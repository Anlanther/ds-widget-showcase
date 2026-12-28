import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    signal,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import type {
    WidgetEditorValue,
    WidgetLayout,
    WidgetSize,
    WorkspaceWidget,
} from "../../models/workbench.model";
import { normalizeWidgetLayout, widgetDefaultSize } from "./widget-layout";
import { WorkbenchPersistence } from "./workbench.persistence";
import { WorkbenchSaveQueue } from "./workbench-save-queue";
import {
    createPlacedWidget,
    replaceWorkspaceWidget,
    sameLayout,
    toInstanceMetadata,
    updateWidgetLayout,
} from "./workbench-widget-operations";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Workspace widgets could not be saved.";
}

/**
 * Feature state for workspace widget instances: metadata, placement, and size.
 * Persisted widgets load from the backend, local edits overlay them for the route
 * session, and edits save back through a debounced, serialized RxJS stream.
 */
@Injectable()
export class WorkbenchStore {
    private readonly catalog = inject(WidgetCatalog);
    private readonly persistence = inject(WorkbenchPersistence);
    private readonly destroyRef = inject(DestroyRef);
    private readonly persistedWidgets = rxResource({
        stream: () => this.persistence.load(),
        debugName: "workbench.persistedWidgets",
    });
    private readonly editedWidgets = signal<
        ReadonlyMap<string, readonly WorkspaceWidget[]>
    >(new Map(), {
        debugName: "workbench.editedWidgets",
    });
    private readonly removedWorkspaces = signal<ReadonlySet<string>>(
        new Set(),
        { debugName: "workbench.removedWorkspaces" },
    );
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "workbench.saveError",
    });
    private readonly widgets = computed(
        () => {
            const removed = this.removedWorkspaces();
            const merged = new Map<string, readonly WorkspaceWidget[]>();
            for (const [
                workspaceId,
                workspaceWidgets,
            ] of this.persistedWidgets.value() ?? []) {
                if (!removed.has(workspaceId)) {
                    merged.set(workspaceId, workspaceWidgets);
                }
            }
            for (const [
                workspaceId,
                workspaceWidgets,
            ] of this.editedWidgets()) {
                if (!removed.has(workspaceId)) {
                    merged.set(workspaceId, workspaceWidgets);
                }
            }
            return merged;
        },
        { debugName: "workbench.widgets" },
    );
    private readonly saveQueue: WorkbenchSaveQueue;

    readonly workspaceWidgets = this.widgets;
    readonly loading = this.persistedWidgets.isLoading;
    readonly loadError = this.persistedWidgets.error;
    readonly saveError = this.saveErrorState.asReadonly();

    constructor() {
        this.saveQueue = new WorkbenchSaveQueue(this.destroyRef, {
            takeSnapshot: () => this.takeSaveSnapshot(),
            save: (snapshot) => this.persistence.save(snapshot),
            onSaved: () => this.saveErrorState.set(null),
            onError: (error) => this.saveErrorState.set(toErrorMessage(error)),
        });
    }

    selectWorkspaceWidgets(
        workspaceId: Signal<string>,
    ): Signal<readonly WorkspaceWidget[]> {
        return computed(() => this.widgets().get(workspaceId()) ?? [], {
            debugName: "workbench.workspaceWidgets",
        });
    }

    removeWorkspace(workspaceId: string): void {
        this.editedWidgets.update((current) => {
            if (!current.has(workspaceId)) {
                return current;
            }
            const next = new Map(current);
            next.delete(workspaceId);
            return next;
        });
        this.removedWorkspaces.update((current) => {
            if (current.has(workspaceId)) {
                return current;
            }
            const next = new Set(current);
            next.add(workspaceId);
            return next;
        });
    }

    addWidget(
        workspaceId: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const entry = this.catalog.entryFor(value.type);
        if (!entry) {
            return undefined;
        }
        return this.appendWidget(
            workspaceId,
            {
                type: value.type,
                metadata: toInstanceMetadata(
                    value.metadata,
                    value.metadata.uuid || undefined,
                ),
                icon: entry.metadata.icon,
                iconTone: entry.metadata.iconTone,
                frame: value.frame,
            },
            value.size,
        );
    }

    addWidgetFromDefinition(
        workspaceId: string,
        definition: WidgetMetadata,
        preferred?: Pick<WidgetLayout, "x" | "y">,
    ): WorkspaceWidget | undefined {
        if (!this.catalog.entryFor(definition.type)) {
            return undefined;
        }
        return this.appendWidget(
            workspaceId,
            {
                type: definition.type,
                metadata: toInstanceMetadata(definition),
                icon: definition.icon,
                iconTone: definition.iconTone,
            },
            widgetDefaultSize(definition),
            preferred,
        );
    }

    ensureWidgetFromDefinition(
        workspaceId: string,
        definition: WidgetMetadata,
    ): WorkspaceWidget | undefined {
        const existing = (this.widgets().get(workspaceId) ?? []).find(
            (widget) => widget.type === definition.type,
        );
        return (
            existing ?? this.addWidgetFromDefinition(workspaceId, definition)
        );
    }

    removeWidget(
        workspaceId: string,
        uuid: string,
    ): WorkspaceWidget | undefined {
        const widgets = this.widgets().get(workspaceId);
        const removed = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !removed) {
            return undefined;
        }
        this.setWorkspaceWidgets(
            workspaceId,
            widgets.filter((widget) => widget.metadata.uuid !== uuid),
        );
        return removed;
    }

    updateWidget(
        workspaceId: string,
        uuid: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const result = replaceWorkspaceWidget(
            this.widgets().get(workspaceId),
            uuid,
            (existing, widgets) => {
                const metadata = toInstanceMetadata(value.metadata, uuid);
                return {
                    ...existing,
                    metadata,
                    frame: value.frame,
                    layout: updateWidgetLayout(
                        existing,
                        widgets,
                        uuid,
                        value.size,
                    ),
                };
            },
        );
        if (!result) {
            return undefined;
        }
        this.setWorkspaceWidgets(workspaceId, result.widgets);
        return result.updated;
    }

    updateLayout(
        workspaceId: string,
        uuid: string,
        layout: WidgetLayout,
    ): void {
        const result = replaceWorkspaceWidget(
            this.widgets().get(workspaceId),
            uuid,
            (existing) => {
                const normalized = normalizeWidgetLayout(layout);
                if (sameLayout(existing.layout, normalized)) {
                    return undefined;
                }
                return { ...existing, layout: normalized };
            },
        );
        if (result) {
            this.setWorkspaceWidgets(workspaceId, result.widgets);
        }
    }

    private appendWidget(
        workspaceId: string,
        widget: Omit<WorkspaceWidget, "layout">,
        size: WidgetSize,
        preferred?: Pick<WidgetLayout, "x" | "y">,
    ): WorkspaceWidget {
        const widgets = this.widgets().get(workspaceId) ?? [];
        const created = createPlacedWidget(widgets, widget, size, preferred);
        this.setWorkspaceWidgets(workspaceId, [...widgets, created]);
        return created;
    }

    private setWorkspaceWidgets(
        workspaceId: string,
        widgets: readonly WorkspaceWidget[],
    ): void {
        this.editedWidgets.update((current) => {
            const next = new Map(current);
            next.set(workspaceId, widgets);
            return next;
        });
        this.saveQueue.notifyChanged();
    }

    private takeSaveSnapshot(): ReadonlyMap<
        string,
        readonly WorkspaceWidget[]
    > {
        return this.widgets();
    }
}
