import { Component, computed, inject, input, output } from "@angular/core";
import { DsEmptyState, DsIcon } from "@design-system/ui";
import type {
    WidgetAction,
    WidgetFeatureAccess,
} from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../../core/federation/widget-catalog";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import { resolveWidgetFrameConfig } from "../../../state/workbench/widget-frame-config";
import { RemoteWidget } from "../../remote-widget/remote-widget";
import type {
    WorkspaceGridWidgetAction,
    WorkspaceGridWidgetFrameAction,
    WorkspaceWidgetFrameAction,
} from "../workspace-grid.model";

@Component({
    selector: "app-workspace-widget-slot",
    imports: [DsEmptyState, DsIcon, RemoteWidget],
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
    readonly locked = input<boolean>(false);
    readonly readOnly = input<boolean>(false);
    readonly lockReason = input<string | undefined>(undefined);
    readonly readOnlyReason = input<string | undefined>(undefined);
    readonly features = input<Readonly<Record<string, WidgetFeatureAccess>>>(
        {},
    );
    readonly collapsed = input<boolean>(false);
    readonly maximized = input<boolean>(false);
    readonly canMaximize = input<boolean>(false);
    readonly action = output<WorkspaceGridWidgetAction>();
    readonly frameAction = output<WorkspaceGridWidgetFrameAction>();
    readonly toggleMaximize = output<void>();

    protected readonly effectiveCollapsed = computed(
        () => this.collapsed() && !this.maximized(),
        { debugName: "workspaceWidgetSlot.effectiveCollapsed" },
    );

    protected readonly frameConfig = computed(() =>
        resolveWidgetFrameConfig(
            this.widget().frame,
            this.catalog.entryFor(this.widget().type)?.metadata.frame,
        ),
    );

    protected onAction(action: WidgetAction): void {
        this.action.emit({ widget: this.widget(), action });
    }

    protected onEdit(): void {
        this.emitFrameAction("edit");
    }

    protected onRemove(): void {
        this.emitFrameAction("remove");
    }

    protected onToggleCollapse(): void {
        this.emitFrameAction("toggle-collapse");
    }

    protected onToggleMaximize(): void {
        this.toggleMaximize.emit();
    }

    private emitFrameAction(action: WorkspaceWidgetFrameAction): void {
        this.frameAction.emit({ widget: this.widget(), action });
    }
}
