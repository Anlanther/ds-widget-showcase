import { Component, computed, inject, input, output } from "@angular/core";
import { DsEmptyState } from "@design-system/ui";
import type { WidgetAction } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../../core/federation/widget-catalog";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import { resolveWidgetFrameConfig } from "../../../state/workbench/widget-frame-config";
import { RemoteWidget } from "../../remote-widget/remote-widget";
import type { WorkspaceGridWidgetAction } from "../workspace-grid.model";

@Component({
    selector: "app-workspace-widget-slot",
    imports: [DsEmptyState, RemoteWidget],
    templateUrl: "./workspace-widget-slot.html",
    styleUrl: "./workspace-widget-slot.scss",
})
export class WorkspaceWidgetSlot {
    private readonly catalog = inject(WidgetCatalog);

    readonly widget = input.required<WorkspaceWidget>();
    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly loading = input<boolean>(false);
    readonly manageable = input<boolean>(false);
    readonly collapsed = input<boolean>(false);
    readonly action = output<WorkspaceGridWidgetAction>();

    protected readonly frameConfig = computed(() =>
        resolveWidgetFrameConfig(
            this.widget().frame,
            this.catalog.entryFor(this.widget().type)?.metadata.frame,
        ),
    );

    protected onAction(action: WidgetAction): void {
        this.action.emit({ widget: this.widget(), action });
    }
}
