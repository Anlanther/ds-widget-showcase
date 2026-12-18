import { Injectable, computed, signal } from "@angular/core";
import type { Signal } from "@angular/core";
import { WORKSPACE_TABS } from "../constants/workspace-tabs.constants";
import { getWidgetKindCatalogEntry } from "../constants/widget-catalog.constants";
import type {
    TabConfig,
    WidgetEditorValue,
    WidgetLayout,
    WidgetMetadata,
    WorkspaceWidget,
} from "../models/workbench.model";
import {
    createInitialLayout,
    createWidgetUuid,
    findAvailableLayout,
    normalizeWidgetLayout,
} from "./widget-layout";

function createInitialWorkspaceWidgets(
    tabs: readonly TabConfig[],
): ReadonlyMap<string, readonly WorkspaceWidget[]> {
    const result = new Map<string, readonly WorkspaceWidget[]>();
    for (const tab of tabs) {
        for (const workspace of tab.workspaces) {
            result.set(
                workspace.id,
                workspace.widgets.map((widget, index) => ({
                    ...widget,
                    layout: createInitialLayout(index),
                })),
            );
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
 * Lifetime matches the workbench route, so switching tabs or workspaces keeps edits
 * for the session and a full reload restores the seeded catalog.
 */
@Injectable()
export class WorkbenchStore {
    private readonly workspaceWidgetsState = signal<
        ReadonlyMap<string, readonly WorkspaceWidget[]>
    >(createInitialWorkspaceWidgets(WORKSPACE_TABS));

    readonly workspaceWidgets = this.workspaceWidgetsState.asReadonly();

    selectWorkspaceWidgets(
        workspaceId: Signal<string>,
    ): Signal<readonly WorkspaceWidget[]> {
        return computed(
            () => this.workspaceWidgetsState().get(workspaceId()) ?? [],
        );
    }

    addWidget(
        workspaceId: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const widgets = this.workspaceWidgetsState().get(workspaceId);
        if (!widgets) {
            return undefined;
        }
        const catalogEntry = getWidgetKindCatalogEntry(value.kind);
        const uuid = value.metadata.uuid || createWidgetUuid();
        const metadata: WidgetMetadata = {
            uuid,
            name: value.metadata.name,
            description: value.metadata.description,
            tags: [...value.metadata.tags],
        };
        const widget: WorkspaceWidget = {
            kind: value.kind,
            metadata,
            icon: catalogEntry.icon,
            iconTone: catalogEntry.iconTone,
            layout: findAvailableLayout(
                widgets.map((item) => item.layout),
                value.size,
            ),
        };
        this.workspaceWidgetsState.set(
            replaceWorkspaceWidgets(this.workspaceWidgetsState(), workspaceId, [
                ...widgets,
                widget,
            ]),
        );
        return widget;
    }

    removeWidget(
        workspaceId: string,
        uuid: string,
    ): WorkspaceWidget | undefined {
        const widgets = this.workspaceWidgetsState().get(workspaceId);
        const removed = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !removed) {
            return undefined;
        }
        this.workspaceWidgetsState.set(
            replaceWorkspaceWidgets(
                this.workspaceWidgetsState(),
                workspaceId,
                widgets.filter((widget) => widget.metadata.uuid !== uuid),
            ),
        );
        return removed;
    }

    updateWidget(
        workspaceId: string,
        uuid: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const widgets = this.workspaceWidgetsState().get(workspaceId);
        const existing = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !existing) {
            return undefined;
        }
        const metadata: WidgetMetadata = {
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
        this.workspaceWidgetsState.set(
            replaceWorkspaceWidgets(
                this.workspaceWidgetsState(),
                workspaceId,
                widgets.map((widget) =>
                    widget.metadata.uuid === uuid ? updated : widget,
                ),
            ),
        );
        return updated;
    }

    updateLayout(
        workspaceId: string,
        uuid: string,
        layout: WidgetLayout,
    ): void {
        const widgets = this.workspaceWidgetsState().get(workspaceId);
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
        this.workspaceWidgetsState.set(
            replaceWorkspaceWidgets(
                this.workspaceWidgetsState(),
                workspaceId,
                widgets.map((widget) =>
                    widget.metadata.uuid === uuid
                        ? { ...widget, layout: normalized }
                        : widget,
                ),
            ),
        );
    }
}
