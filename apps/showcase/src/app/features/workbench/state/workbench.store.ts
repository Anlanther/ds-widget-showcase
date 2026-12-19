import { Injectable, computed, inject, signal } from "@angular/core";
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

function replaceWorkspaceWidgets(
    current: ReadonlyMap<string, readonly WorkspaceWidget[]>,
    workspaceId: string,
    widgets: readonly WorkspaceWidget[],
): ReadonlyMap<string, readonly WorkspaceWidget[]> {
    const next = new Map(current);
    next.set(workspaceId, widgets);
    return next;
}

function sameLayout(first: WidgetLayout, second: WidgetLayout): boolean {
    return (
        first.x === second.x &&
        first.y === second.y &&
        first.cols === second.cols &&
        first.rows === second.rows
    );
}

/**
 * Feature state for workspace widget instances: metadata, placement, and size.
 * Initial widget seeds resolve their widget-level metadata from {@link WidgetCatalog}.
 * Edits apply once the user changes workspace widgets and live for the route session.
 */
@Injectable()
export class WorkbenchStore {
    private readonly catalog = inject(WidgetCatalog);
    private readonly widgetsState = signal<ReadonlyMap<
        string,
        readonly WorkspaceWidget[]
    > | null>(null);
    private readonly initialWidgets = computed(() =>
        buildInitialWorkspaceWidgets(WORKSPACE_TABS, this.catalog.entries()),
    );
    private readonly widgets = computed(
        () => this.widgetsState() ?? this.initialWidgets(),
    );

    readonly workspaceWidgets = this.widgets;

    selectWorkspaceWidgets(
        workspaceId: Signal<string>,
    ): Signal<readonly WorkspaceWidget[]> {
        return computed(() => this.widgets().get(workspaceId()) ?? []);
    }

    addWidget(
        workspaceId: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const widgets = this.widgets().get(workspaceId);
        const entry = this.catalog.entryFor(value.type);
        if (!widgets || !entry) {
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
        const widgets = this.widgets().get(workspaceId);
        if (!widgets || !this.catalog.entryFor(definition.type)) {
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
        this.widgetsState.set(
            replaceWorkspaceWidgets(this.widgets(), workspaceId, widgets),
        );
    }
}
