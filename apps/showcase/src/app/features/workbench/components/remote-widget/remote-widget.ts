import { NgComponentOutlet } from "@angular/common";
import {
    Component,
    computed,
    inject,
    input,
    output,
    resource,
} from "@angular/core";
import { DsButton, DsEmptyState } from "@design-system/ui";
import type {
    WidgetAction,
    WidgetActionHandler,
    WidgetHostInputs,
} from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { RemoteWidgetLoader } from "../../services/remote-widget-loader";

@Component({
    selector: "app-remote-widget",
    imports: [NgComponentOutlet, DsButton, DsEmptyState],
    templateUrl: "./remote-widget.html",
    styleUrl: "./remote-widget.scss",
})
export class RemoteWidget {
    private readonly loader = inject(RemoteWidgetLoader);
    private readonly catalog = inject(WidgetCatalog);

    readonly type = input.required<string>();
    readonly widget = input.required<WorkspaceWidget>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly manageable = input<boolean>(false);
    readonly action = output<WidgetAction>();

    private readonly forwardAction: WidgetActionHandler = (action) =>
        this.action.emit(action);

    protected readonly unavailableEntry = computed(() => {
        const entry = this.catalog.entryFor(this.type());
        return entry?.disabled ? entry : undefined;
    });

    protected readonly loadedComponent = resource({
        params: () => this.type(),
        loader: ({ params }) => this.loader.load(params),
        debugName: "remoteWidget.loadedComponent",
    });
    protected readonly componentInputs = computed<Record<string, unknown>>(
        () => {
            const widget = this.widget();
            const inputs: WidgetHostInputs = {
                widgetId: widget.metadata.uuid,
                workspaceId: this.workspaceId(),
                appId: this.appId(),
                title: widget.metadata.name,
                subtitle: widget.metadata.description,
                icon: widget.icon,
                iconTone: widget.iconTone ?? "primary",
                badge: widget.badge,
                badgeVariant: widget.badgeVariant ?? "neutral",
                tags: widget.metadata.tags,
                cols: widget.layout.cols,
                rows: widget.layout.rows,
                manageable: this.manageable(),
                onAction: this.forwardAction,
            };
            return { host: inputs };
        },
        { debugName: "remoteWidget.componentInputs" },
    );

    protected retry(): void {
        this.loadedComponent.reload();
    }
}
