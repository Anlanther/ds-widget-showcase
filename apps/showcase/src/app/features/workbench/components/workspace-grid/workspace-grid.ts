import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    output,
} from "@angular/core";
import { DsEmptyState } from "@design-system/ui";
import type { WidgetAction } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import { AccessService } from "../../../../core/state/access.service";
import { WidgetCollapseStore } from "../../../../core/state/widget-collapse.store";
import type {
    WorkspaceLayoutMode,
    WorkspaceWidget,
} from "../../models/workbench.model";
import { resolveWidgetFrameConfig } from "../../state/workbench/widget-frame-config";
import { findAvailableLayout } from "../../state/workbench/widget-layout";
import { WorkbenchStore } from "../../state/workbench/workbench.store";
import { WorkspaceGridCanvas } from "./workspace-grid-canvas/workspace-grid-canvas";
import { WorkspaceGridStack } from "./workspace-grid-stack/workspace-grid-stack";
import type {
    WorkspaceGridLayoutChange,
    WorkspaceGridStackReorder,
    WorkspaceGridWidgetAction,
    WorkspaceGridWidgetFrameAction,
    WorkspaceWidgetView,
} from "./workspace-grid.model";

@Component({
    selector: "app-workspace-grid",
    imports: [WorkspaceGridCanvas, WorkspaceGridStack, DsEmptyState],
    templateUrl: "./workspace-grid.html",
    styleUrl: "./workspace-grid.scss",
})
export class WorkspaceGrid {
    private readonly store = inject(WorkbenchStore);
    private readonly access = inject(AccessService);
    private readonly collapse = inject(WidgetCollapseStore);
    private readonly catalog = inject(WidgetCatalog);

    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly active = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly compact = input<boolean>(false);
    readonly layoutMode = input<WorkspaceLayoutMode>("fit");
    readonly canManageWidgets = input<boolean>(false);
    readonly editWidget = output<WorkspaceWidget>();
    readonly removeWidget = output<WorkspaceWidget>();
    readonly widgetAction = output<WidgetAction>();

    private readonly widgets = this.store.selectWorkspaceWidgets(
        this.workspaceId,
    );
    protected readonly activated = linkedSignal<boolean, boolean>({
        source: () => this.active(),
        computation: (active, previous) => Boolean(previous?.value) || active,
        debugName: "workspaceGrid.activated",
    });
    protected readonly slotLoading = computed(
        () => this.loading() || !this.activated(),
        { debugName: "workspaceGrid.slotLoading" },
    );
    protected readonly widgetViews = computed<readonly WorkspaceWidgetView[]>(
        () =>
            this.widgets().flatMap((widget) => {
                const decision = this.access.widgetDecision(
                    this.appId(),
                    this.workspaceId(),
                    widget.type,
                );
                if (decision.level === "hidden") {
                    return [];
                }
                const metadata = this.catalog.entryFor(widget.type)?.metadata;
                const frame = resolveWidgetFrameConfig(
                    widget.frame,
                    metadata?.frame,
                );
                const features: Record<
                    string,
                    ReturnType<AccessService["widgetFeatureAccess"]>
                > = {};
                for (const feature of metadata?.features ?? []) {
                    features[feature.key] = this.access.widgetFeatureAccess(
                        this.appId(),
                        this.workspaceId(),
                        widget.type,
                        feature.key,
                    );
                }
                return [
                    {
                        widget,
                        locked: decision.level === "locked",
                        readOnly: decision.level === "readOnly",
                        lockReason: decision.reason,
                        readOnlyReason: decision.reason,
                        features,
                        collapsed:
                            !frame.hideHeader &&
                            this.collapse.isCollapsed(widget.type),
                    },
                ];
            }),
        { debugName: "workspaceGrid.widgetViews" },
    );
    protected readonly hasWidgets = computed(
        () => this.widgetViews().length > 0,
        { debugName: "workspaceGrid.hasWidgets" },
    );

    protected onWidgetAction(event: WorkspaceGridWidgetAction): void {
        if (event.action.type === "notify") {
            this.widgetAction.emit(event.action);
        }
    }

    protected onFrameAction(event: WorkspaceGridWidgetFrameAction): void {
        switch (event.action) {
            case "edit":
                this.editWidget.emit(event.widget);
                break;
            case "remove":
                this.removeWidget.emit(event.widget);
                break;
            case "toggle-collapse":
                this.collapse.toggle(event.widget.type);
                break;
        }
    }

    protected onLayoutChange(change: WorkspaceGridLayoutChange): void {
        if (!this.canManageWidgets()) {
            return;
        }
        this.store.updateLayout(
            this.workspaceId(),
            change.widgetId,
            change.layout,
        );
    }

    protected onStackReorder({
        upper,
        lower,
    }: WorkspaceGridStackReorder): void {
        if (!this.canManageWidgets()) {
            return;
        }
        const others = this.widgetViews()
            .filter(
                ({ widget }) =>
                    widget.metadata.uuid !== upper.metadata.uuid &&
                    widget.metadata.uuid !== lower.metadata.uuid,
            )
            .map(({ widget }) => widget.layout);
        const upperLayout = findAvailableLayout(
            others,
            upper.layout,
            lower.layout,
        );
        const lowerLayout = findAvailableLayout(
            [...others, upperLayout],
            lower.layout,
            { x: upperLayout.x, y: upperLayout.y + upperLayout.rows },
        );
        this.store.updateLayout(
            this.workspaceId(),
            upper.metadata.uuid,
            upperLayout,
        );
        this.store.updateLayout(
            this.workspaceId(),
            lower.metadata.uuid,
            lowerLayout,
        );
    }
}
