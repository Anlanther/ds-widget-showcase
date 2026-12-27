import { Component, computed, input, output } from "@angular/core";
import { DsIconButton } from "@design-system/ui";
import {
    WIDGET_STACK_COLLAPSED_HEIGHT,
    widgetStackHeightForRows,
} from "../../../constants/widget-grid.constants";
import { WorkspaceWidgetSlot } from "../workspace-widget-slot/workspace-widget-slot";
import type {
    WorkspaceGridStackReorder,
    WorkspaceGridWidgetAction,
    WorkspaceGridWidgetFrameAction,
    WorkspaceWidgetView,
} from "../workspace-grid.model";

@Component({
    selector: "app-workspace-grid-stack",
    imports: [DsIconButton, WorkspaceWidgetSlot],
    templateUrl: "./workspace-grid-stack.html",
    styleUrl: "./workspace-grid-stack.scss",
})
export class WorkspaceGridStack {
    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly loading = input<boolean>(false);
    readonly canManageWidgets = input<boolean>(false);
    readonly views = input.required<readonly WorkspaceWidgetView[]>();

    readonly widgetAction = output<WorkspaceGridWidgetAction>();
    readonly frameAction = output<WorkspaceGridWidgetFrameAction>();
    readonly reorder = output<WorkspaceGridStackReorder>();

    protected readonly orderedViews = computed<readonly WorkspaceWidgetView[]>(
        () =>
            [...this.views()].sort(
                (first, second) =>
                    first.widget.layout.y - second.widget.layout.y ||
                    first.widget.layout.x - second.widget.layout.x,
            ),
        { debugName: "workspaceGridStack.orderedViews" },
    );

    protected stackHeight(view: WorkspaceWidgetView): number {
        return view.collapsed
            ? WIDGET_STACK_COLLAPSED_HEIGHT
            : widgetStackHeightForRows(view.widget.layout.rows);
    }

    protected move(index: number, direction: -1 | 1): void {
        const ordered = this.orderedViews();
        const widget = ordered[index]?.widget;
        const neighbor = ordered[index + direction]?.widget;
        if (!widget || !neighbor) {
            return;
        }
        const upper = direction === -1 ? widget : neighbor;
        const lower = direction === -1 ? neighbor : widget;
        this.reorder.emit({ upper, lower });
    }
}
