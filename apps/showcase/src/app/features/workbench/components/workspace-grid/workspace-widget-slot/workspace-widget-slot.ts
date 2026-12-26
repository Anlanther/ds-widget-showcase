import { Component, input, output } from "@angular/core";
import { DsEmptyState } from "@design-system/ui";
import type { WidgetAction } from "@shared-state/shared-state";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import { RemoteWidget } from "../../remote-widget/remote-widget";
import type { WorkspaceGridWidgetAction } from "../workspace-grid.model";

@Component({
    selector: "app-workspace-widget-slot",
    imports: [DsEmptyState, RemoteWidget],
    templateUrl: "./workspace-widget-slot.html",
    styleUrl: "./workspace-widget-slot.scss",
})
export class WorkspaceWidgetSlot {
    readonly widget = input.required<WorkspaceWidget>();
    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly loading = input<boolean>(false);
    readonly manageable = input<boolean>(false);
    readonly collapsed = input<boolean>(false);
    readonly action = output<WorkspaceGridWidgetAction>();

    protected onAction(action: WidgetAction): void {
        this.action.emit({ widget: this.widget(), action });
    }
}
