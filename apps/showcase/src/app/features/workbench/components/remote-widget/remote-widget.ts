import { NgComponentOutlet } from "@angular/common";
import {
    Component,
    computed,
    inject,
    input,
    output,
    resource,
} from "@angular/core";
import { DsButton } from "@design-system/ui";
import type {
    WidgetAction,
    WidgetActionHandler,
    WidgetHostInputs,
} from "../../../../../../../../libs/shared-state/src";
import type { WidgetConfig, WidgetKind } from "../../models/workbench.model";
import { RemoteWidgetLoader } from "../../services/remote-widget-loader";

@Component({
    selector: "app-remote-widget",
    imports: [NgComponentOutlet, DsButton],
    templateUrl: "./remote-widget.html",
    styleUrl: "./remote-widget.scss",
})
export class RemoteWidget {
    private readonly loader = inject(RemoteWidgetLoader);

    readonly kind = input.required<WidgetKind>();
    readonly widget = input.required<WidgetConfig>();
    readonly workspaceId = input.required<string>();
    readonly action = output<WidgetAction>();

    private readonly forwardAction: WidgetActionHandler = (action) =>
        this.action.emit(action);

    protected readonly loadedComponent = resource({
        params: () => this.kind(),
        loader: ({ params }) => this.loader.load(params),
    });
    protected readonly componentInputs = computed<Record<string, unknown>>(
        () => {
            const widget = this.widget();
            const inputs: WidgetHostInputs = {
                widgetId: widget.id,
                workspaceId: this.workspaceId(),
                title: widget.title,
                subtitle: widget.subtitle,
                icon: widget.icon,
                iconTone: widget.iconTone ?? "primary",
                badge: widget.badge,
                badgeVariant: widget.badgeVariant ?? "neutral",
                onAction: this.forwardAction,
            };
            return { ...inputs };
        },
    );

    protected retry(): void {
        this.loadedComponent.reload();
    }
}
