import type {
    WidgetInstanceMetadata,
    WidgetLayout,
    WidgetSize,
    WorkspaceWidget,
} from "../../models/workbench.model";
import {
    createWidgetUuid,
    findAvailableLayout,
    resolveWidgetPlacement,
} from "./widget-layout";

export function toInstanceMetadata(
    source: Pick<WidgetInstanceMetadata, "name" | "description" | "tags">,
    uuid: string = createWidgetUuid(),
): WidgetInstanceMetadata {
    return {
        uuid,
        name: source.name,
        description: source.description,
        tags: [...source.tags],
    };
}

export function sameLayout(first: WidgetLayout, second: WidgetLayout): boolean {
    return (
        first.x === second.x &&
        first.y === second.y &&
        first.cols === second.cols &&
        first.rows === second.rows
    );
}

export function createPlacedWidget(
    widgets: readonly WorkspaceWidget[],
    widget: Omit<WorkspaceWidget, "layout">,
    size: WidgetSize,
    preferred?: Pick<WidgetLayout, "x" | "y">,
): WorkspaceWidget {
    return {
        ...widget,
        layout: resolveWidgetPlacement(
            widgets.map((item) => item.layout),
            size,
            preferred,
        ),
    };
}

export function updateWidgetLayout(
    existing: WorkspaceWidget,
    widgets: readonly WorkspaceWidget[],
    uuid: string,
    size: WidgetSize,
): WidgetLayout {
    const sizeChanged =
        existing.layout.cols !== size.cols ||
        existing.layout.rows !== size.rows;
    return sizeChanged
        ? findAvailableLayout(
              widgets
                  .filter((widget) => widget.metadata.uuid !== uuid)
                  .map((widget) => widget.layout),
              size,
              { x: existing.layout.x, y: existing.layout.y },
          )
        : existing.layout;
}

export function replaceWorkspaceWidget(
    widgets: readonly WorkspaceWidget[] | undefined,
    uuid: string,
    update: (
        widget: WorkspaceWidget,
        widgets: readonly WorkspaceWidget[],
    ) => WorkspaceWidget | undefined,
):
    | { updated: WorkspaceWidget; widgets: readonly WorkspaceWidget[] }
    | undefined {
    const existing = widgets?.find((widget) => widget.metadata.uuid === uuid);
    if (!widgets || !existing) {
        return undefined;
    }
    const updated = update(existing, widgets);
    if (!updated) {
        return undefined;
    }
    return {
        updated,
        widgets: widgets.map((widget) =>
            widget.metadata.uuid === uuid ? updated : widget,
        ),
    };
}
