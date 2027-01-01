import {
    DestroyRef,
    Injectable,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from "@angular/core";
import { DsSnackbarService } from "@design-system/overlays";
import type {
    HostCommandResult,
    HostWidgetDialogOpenPayload,
} from "@interop/interop";
import { SharedStateService } from "@shared-state/shared-state";
import type {
    WidgetAction,
    WidgetDialogInputs,
    WidgetFeatureAccess,
} from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import { appIdForTabId } from "../../../../core/state/app-identity";
import { AccessService } from "../../../../core/state/access.service";
import { WidgetStateStore } from "../../../../core/state/widget-state.store";
import { createUuid } from "../../../../core/utils/create-uuid";
import { ShellNavigationStore } from "../../../../shell/state/shell-navigation.store";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { WorkspaceSelectionStore } from "../workspace-selection/workspace-selection.store";
import type {
    WidgetDialogInstance,
    WidgetDialogSize,
} from "./widget-dialog.model";
import {
    WIDGET_DIALOG_DEFAULT_SIZE,
    clampWidgetDialogSize,
    validateWidgetDialogRequest,
} from "./widget-dialog.model";

interface ActiveDialogContext {
    readonly appId: string;
    readonly workspaceId: string;
}

/**
 * Route-scoped state for host-owned widget dialogs.
 * Resolves the active app and workspace, validates host command payloads,
 * tracks transient dialog instances, and prunes dialog widget state on close.
 */
@Injectable()
export class WidgetDialogStore {
    private readonly navigation = inject(ShellNavigationStore);
    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly catalog = inject(WidgetCatalog);
    private readonly access = inject(AccessService);
    private readonly widgetStateStore = inject(WidgetStateStore);
    private readonly sharedState = inject(SharedStateService);
    private readonly snackbar = inject(DsSnackbarService);
    private readonly destroyRef = inject(DestroyRef);

    private readonly instancesState = signal<readonly WidgetDialogInstance[]>(
        [],
        { debugName: "widgetDialogStore.instances" },
    );
    private readonly rememberedSizes = new Map<string, WidgetDialogSize>();
    private readonly finalized = new Set<string>();
    private readonly activeContext = computed<ActiveDialogContext | undefined>(
        () => {
            const tab = this.navigation.activeTab();
            if (!tab) {
                return undefined;
            }
            const selectedId = this.workspaceSelection.selectedWorkspaceId(
                tab.id,
            );
            const appId = appIdForTabId(tab.id);
            const accessible = tab.workspaces.filter((workspace) => {
                const level = this.access.workspaceDecision(
                    appId,
                    workspace.id,
                ).level;
                return level !== "hidden" && level !== "locked";
            });
            const workspace =
                accessible.find((item) => item.id === selectedId) ??
                accessible[0];
            if (!workspace) {
                return undefined;
            }
            return {
                appId,
                workspaceId: workspace.id,
            };
        },
        { debugName: "widgetDialogStore.activeContext" },
    );

    readonly instances = this.instancesState.asReadonly();

    constructor() {
        let activeKey = this.contextKey(this.activeContext());
        effect(
            () => {
                const active = this.activeContext();
                const nextKey = this.contextKey(active);
                if (nextKey === activeKey) {
                    return;
                }
                activeKey = nextKey;
                untracked(() => this.pruneDialogsForContext(active));
            },
            { debugName: "widgetDialogStore.closeOnContextChange" },
        );
        this.destroyRef.onDestroy(() => {
            const remaining = this.instancesState();
            this.instancesState.set([]);
            for (const instance of remaining) {
                this.finalize(instance);
            }
        });
    }

    open(request: HostWidgetDialogOpenPayload): HostCommandResult {
        const validation = validateWidgetDialogRequest(request);
        if (!validation.ok) {
            return validation;
        }
        const payload = validation.value;
        const active = this.activeContext();
        if (!active) {
            return {
                ok: false,
                reason: "Open a workspace before opening a widget dialog.",
            };
        }
        const entry = this.catalog.entryFor(payload.widgetType);
        if (!entry) {
            return {
                ok: false,
                reason: `Widget "${payload.widgetType}" was not found.`,
            };
        }
        if (entry.disabled) {
            return {
                ok: false,
                reason:
                    entry.disabledReason ??
                    `Widget "${payload.widgetType}" is disabled in the active release catalogue.`,
            };
        }
        const decision = this.access.widgetDecision(
            active.appId,
            active.workspaceId,
            payload.widgetType,
        );
        if (decision.level === "hidden" || decision.level === "locked") {
            return {
                ok: false,
                reason:
                    decision.reason ??
                    `Widget "${payload.widgetType}" is not available in this workspace.`,
            };
        }
        const readOnly = decision.level === "readOnly";
        const widgetId = `dialog:${createUuid()}`;
        const metadata = entry.metadata;
        const features: Record<string, WidgetFeatureAccess> = {};
        for (const feature of metadata.features ?? []) {
            features[feature.key] = this.access.widgetFeatureAccess(
                active.appId,
                active.workspaceId,
                payload.widgetType,
                feature.key,
            );
        }
        const widget: WorkspaceWidget = {
            type: metadata.type,
            metadata: {
                uuid: widgetId,
                name: metadata.name,
                description: metadata.description,
                tags: metadata.tags,
            },
            icon: metadata.icon,
            iconTone: metadata.iconTone,
            layout: {
                x: 0,
                y: 0,
                cols: metadata.defaultCols,
                rows: metadata.defaultRows,
            },
        };
        const size = clampWidgetDialogSize(
            this.rememberedSizes.get(
                this.sizeKey(active.appId, payload.widgetType),
            ) ??
                payload.size ??
                WIDGET_DIALOG_DEFAULT_SIZE,
        );
        const dialog: WidgetDialogInputs = { context: payload.context };
        const instance: WidgetDialogInstance = {
            id: widgetId,
            widgetId,
            appId: active.appId,
            workspaceId: active.workspaceId,
            widgetType: payload.widgetType,
            title: payload.title ?? metadata.name,
            widget,
            dialog,
            width: size.width,
            height: size.height,
            maximized: false,
            movable: payload.movable ?? true,
            confirmClose: payload.confirmClose ?? false,
            readOnly,
            features,
        };
        this.finalized.delete(this.instanceKey(instance));
        this.instancesState.update((items) => [...items, instance]);
        return { ok: true };
    }

    close(instanceId: string): void {
        this.instancesState.update((items) =>
            items.filter((item) => item.id !== instanceId),
        );
    }

    closeAll(): void {
        if (this.instancesState().length === 0) {
            return;
        }
        this.instancesState.set([]);
    }

    private pruneDialogsForContext(
        context: ActiveDialogContext | undefined,
    ): void {
        const current = this.instancesState();
        const remaining = current.filter(
            (instance) =>
                context !== undefined &&
                instance.appId === context.appId &&
                instance.workspaceId === context.workspaceId,
        );
        if (remaining.length === current.length) {
            return;
        }
        this.instancesState.set(remaining);
    }

    onResized(instanceId: string, size: WidgetDialogSize): void {
        const instance = this.instances().find(
            (item) => item.id === instanceId,
        );
        if (!instance) {
            return;
        }
        const clamped = clampWidgetDialogSize(size);
        this.rememberedSizes.set(
            this.sizeKey(instance.appId, instance.widgetType),
            clamped,
        );
        this.updateInstance(instanceId, (item) => ({
            ...item,
            width: clamped.width,
            height: clamped.height,
        }));
    }

    onMaximizedChange(instanceId: string, maximized: boolean): void {
        this.updateInstance(instanceId, (item) =>
            item.maximized === maximized ? item : { ...item, maximized },
        );
    }

    onWidgetAction(instanceId: string, action: WidgetAction): void {
        if (action.type === "notify") {
            this.snackbar.show(action.message, {
                variant: "neutral",
                duration: 4000,
            });
        }
    }

    finalize(instance: WidgetDialogInstance): void {
        const key = this.instanceKey(instance);
        if (this.finalized.has(key)) {
            return;
        }
        this.finalized.add(key);
        this.sharedState.clearWidgetState({
            widgetId: instance.widgetId,
            workspaceId: instance.workspaceId,
        });
        this.widgetStateStore.removeWidget({
            appId: instance.appId,
            workspaceId: instance.workspaceId,
            widgetId: instance.widgetId,
        });
    }

    private updateInstance(
        instanceId: string,
        update: (instance: WidgetDialogInstance) => WidgetDialogInstance,
    ): void {
        this.instancesState.update((items) =>
            items.map((item) => (item.id === instanceId ? update(item) : item)),
        );
    }

    private sizeKey(appId: string, widgetType: string): string {
        return `${appId}::${widgetType}`;
    }

    private instanceKey(instance: WidgetDialogInstance): string {
        return `${instance.appId}::${instance.workspaceId}::${instance.widgetId}`;
    }

    private contextKey(context: ActiveDialogContext | undefined): string {
        return context ? `${context.appId}::${context.workspaceId}` : "";
    }
}
