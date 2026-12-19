import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    resource,
    signal,
} from "@angular/core";
import type { Signal } from "@angular/core";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WORKSPACE_TABS } from "../constants/workspace-tabs.constants";
import type {
    TabConfig,
    WidgetEditorValue,
    WidgetInstanceMetadata,
    WidgetLayout,
    WorkspaceWidget,
} from "../models/workbench.model";
import type { WidgetCatalogEntry } from "../../../core/federation/widget-catalog.model";
import { WidgetCatalog } from "../../../core/federation/widget-catalog";
import {
    clampWidgetSize,
    createInitialLayout,
    createWidgetUuid,
    findAvailableLayout,
    normalizeWidgetLayout,
} from "./widget-layout";
import { WorkbenchPersistence } from "./workbench.persistence";

const SAVE_DEBOUNCE_MS = 250;

function createInstanceMetadata(
    uuid: string,
    definition: WidgetMetadata,
): WidgetInstanceMetadata {
    return {
        uuid,
        name: definition.name,
        description: definition.description,
        tags: [...definition.tags],
    };
}

function buildInitialWorkspaceWidgets(
    tabs: readonly TabConfig[],
    entries: readonly WidgetCatalogEntry[],
): ReadonlyMap<string, readonly WorkspaceWidget[]> {
    const definitions = new Map<string, WidgetMetadata>(
        entries.map((entry) => [entry.metadata.type, entry.metadata]),
    );
    const result = new Map<string, readonly WorkspaceWidget[]>();

    for (const tab of tabs) {
        for (const workspace of tab.workspaces) {
            const widgets: WorkspaceWidget[] = [];
            for (const seed of workspace.widgets) {
                const definition = definitions.get(seed.type);
                if (!definition) {
                    continue;
                }
                const size = clampWidgetSize({
                    cols: definition.defaultCols,
                    rows: definition.defaultRows,
                });
                widgets.push({
                    type: definition.type,
                    metadata: createInstanceMetadata(seed.uuid, definition),
                    icon: definition.icon,
                    iconTone: definition.iconTone,
                    badge: seed.badge,
                    badgeVariant: seed.badgeVariant,
                    layout: createInitialLayout(widgets.length, size),
                });
            }
            result.set(workspace.id, widgets);
        }
    }
    return result;
}

function mergeWorkspaceWidgets(
    initial: ReadonlyMap<string, readonly WorkspaceWidget[]>,
    persisted: ReadonlyMap<string, readonly WorkspaceWidget[]> | undefined,
    edits: ReadonlyMap<string, readonly WorkspaceWidget[]>,
): ReadonlyMap<string, readonly WorkspaceWidget[]> {
    const merged = new Map(initial);
    for (const [workspaceId, widgets] of persisted ?? []) {
        merged.set(workspaceId, widgets);
    }
    for (const [workspaceId, widgets] of edits) {
        merged.set(workspaceId, widgets);
    }
    return merged;
}

function sameLayout(first: WidgetLayout, second: WidgetLayout): boolean {
    return (
        first.x === second.x &&
        first.y === second.y &&
        first.cols === second.cols &&
        first.rows === second.rows
    );
}

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Workspace widgets could not be saved.";
}

/**
 * Feature state for workspace widget instances: metadata, placement, and size.
 * Initial widget seeds resolve their widget-level metadata from {@link WidgetCatalog}.
 * Persisted edits load from the backend and live for the route session while saving back.
 */
@Injectable()
export class WorkbenchStore {
    private readonly catalog = inject(WidgetCatalog);
    private readonly persistence = inject(WorkbenchPersistence);
    private readonly destroyRef = inject(DestroyRef);
    private readonly persistedWidgets = resource({
        loader: () => this.persistence.load(),
        debugName: "workbench.persistedWidgets",
    });
    private readonly editedWidgets = signal<
        ReadonlyMap<string, readonly WorkspaceWidget[]>
    >(new Map(), {
        debugName: "workbench.editedWidgets",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "workbench.saveError",
    });
    private readonly initialWidgets = computed(
        () =>
            buildInitialWorkspaceWidgets(
                WORKSPACE_TABS,
                this.catalog.entries(),
            ),
        { debugName: "workbench.initialWidgets" },
    );
    private readonly widgets = computed(
        () =>
            mergeWorkspaceWidgets(
                this.initialWidgets(),
                this.persistedWidgets.value(),
                this.editedWidgets(),
            ),
        { debugName: "workbench.widgets" },
    );
    private saveTimer: ReturnType<typeof setTimeout> | null = null;
    private savePending = false;
    private saveChain: Promise<void> = Promise.resolve();

    readonly workspaceWidgets = this.widgets;
    readonly loading = this.persistedWidgets.isLoading;
    readonly loadError = this.persistedWidgets.error;
    readonly saveError = this.saveErrorState.asReadonly();

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.flushSave();
        });
    }

    selectWorkspaceWidgets(
        workspaceId: Signal<string>,
    ): Signal<readonly WorkspaceWidget[]> {
        return computed(() => this.widgets().get(workspaceId()) ?? [], {
            debugName: "workbench.workspaceWidgets",
        });
    }

    addWidget(
        workspaceId: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const widgets = this.widgets().get(workspaceId) ?? [];
        const entry = this.catalog.entryFor(value.type);
        if (!entry) {
            return undefined;
        }
        const metadata: WidgetInstanceMetadata = {
            uuid: value.metadata.uuid || createWidgetUuid(),
            name: value.metadata.name,
            description: value.metadata.description,
            tags: [...value.metadata.tags],
        };
        const widget: WorkspaceWidget = {
            type: value.type,
            metadata,
            icon: entry.metadata.icon,
            iconTone: entry.metadata.iconTone,
            layout: findAvailableLayout(
                widgets.map((item) => item.layout),
                value.size,
            ),
        };
        this.setWorkspaceWidgets(workspaceId, [...widgets, widget]);
        return widget;
    }

    addWidgetFromDefinition(
        workspaceId: string,
        definition: WidgetMetadata,
    ): WorkspaceWidget | undefined {
        const widgets = this.widgets().get(workspaceId) ?? [];
        if (!this.catalog.entryFor(definition.type)) {
            return undefined;
        }
        const size = clampWidgetSize({
            cols: definition.defaultCols,
            rows: definition.defaultRows,
        });
        const widget: WorkspaceWidget = {
            type: definition.type,
            metadata: createInstanceMetadata(createWidgetUuid(), definition),
            icon: definition.icon,
            iconTone: definition.iconTone,
            layout: findAvailableLayout(
                widgets.map((item) => item.layout),
                size,
            ),
        };
        this.setWorkspaceWidgets(workspaceId, [...widgets, widget]);
        return widget;
    }

    ensureWidgetFromDefinition(
        workspaceId: string,
        definition: WidgetMetadata,
    ): WorkspaceWidget | undefined {
        const existing = (this.widgets().get(workspaceId) ?? []).find(
            (widget) => widget.type === definition.type,
        );
        if (existing) {
            return existing;
        }
        return this.addWidgetFromDefinition(workspaceId, definition);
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
        const widgets = this.widgets().get(workspaceId);
        const existing = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !existing) {
            return undefined;
        }
        const metadata: WidgetInstanceMetadata = {
            uuid,
            name: value.metadata.name,
            description: value.metadata.description,
            tags: [...value.metadata.tags],
        };
        const sizeChanged =
            existing.layout.cols !== value.size.cols ||
            existing.layout.rows !== value.size.rows;
        const layout = sizeChanged
            ? findAvailableLayout(
                  widgets
                      .filter((widget) => widget.metadata.uuid !== uuid)
                      .map((widget) => widget.layout),
                  value.size,
                  { x: existing.layout.x, y: existing.layout.y },
              )
            : existing.layout;
        const updated: WorkspaceWidget = {
            ...existing,
            metadata,
            layout,
        };
        this.setWorkspaceWidgets(
            workspaceId,
            widgets.map((widget) =>
                widget.metadata.uuid === uuid ? updated : widget,
            ),
        );
        return updated;
    }

    updateLayout(
        workspaceId: string,
        uuid: string,
        layout: WidgetLayout,
    ): void {
        const widgets = this.widgets().get(workspaceId);
        const existing = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !existing) {
            return;
        }
        const normalized = normalizeWidgetLayout(layout);
        if (sameLayout(existing.layout, normalized)) {
            return;
        }
        this.setWorkspaceWidgets(
            workspaceId,
            widgets.map((widget) =>
                widget.metadata.uuid === uuid
                    ? { ...widget, layout: normalized }
                    : widget,
            ),
        );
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
        this.scheduleSave();
    }

    private scheduleSave(): void {
        this.savePending = true;
        if (this.saveTimer !== null) {
            return;
        }
        this.saveTimer = setTimeout(() => {
            this.saveTimer = null;
            this.flushSave();
        }, SAVE_DEBOUNCE_MS);
    }

    private flushSave(): void {
        if (this.saveTimer !== null) {
            clearTimeout(this.saveTimer);
            this.saveTimer = null;
        }
        if (!this.savePending) {
            return;
        }
        this.savePending = false;
        const snapshot = this.widgets();
        this.saveChain = this.saveChain
            .catch(() => undefined)
            .then(async () => {
                try {
                    await this.persistence.save(snapshot);
                    this.saveErrorState.set(null);
                } catch (error: unknown) {
                    this.saveErrorState.set(toErrorMessage(error));
                }
            });
    }
}
