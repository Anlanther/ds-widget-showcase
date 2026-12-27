import { NgComponentOutlet } from "@angular/common";
import {
    Component,
    computed,
    effect,
    inject,
    input,
    output,
    resource,
} from "@angular/core";
import { DsButton, DsEmptyState } from "@design-system/ui";
import type {
    WidgetAction,
    WidgetActionHandler,
    WidgetDialogInputs,
    WidgetHostInputs,
} from "@shared-state/shared-state";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import { WidgetUsageService } from "../../../../core/federation/widget-usage.service";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { RemoteWidgetLoader } from "../../services/remote-widget-loader";
import { resolveWidgetFrameConfig } from "../../state/workbench/widget-frame-config";

@Component({
    selector: "app-remote-widget",
    imports: [NgComponentOutlet, DsButton, DsEmptyState],
    templateUrl: "./remote-widget.html",
    styleUrl: "./remote-widget.scss",
})
export class RemoteWidget {
    private readonly loader = inject(RemoteWidgetLoader);
    private readonly catalog = inject(WidgetCatalog);
    private readonly usage = inject(WidgetUsageService);

    readonly type = input.required<string>();
    readonly widget = input.required<WorkspaceWidget>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly manageable = input<boolean>(false);
    readonly collapsible = input<boolean>(true);
    readonly collapsed = input<boolean>(false);
    readonly dialog = input<WidgetDialogInputs | undefined>(undefined);
    readonly action = output<WidgetAction>();

    private readonly forwardAction: WidgetActionHandler = (action) =>
        this.action.emit(action);

    protected readonly unavailableEntry = computed(() => {
        const entry = this.catalog.entryFor(this.type());
        return entry?.disabled ? entry : undefined;
    });

    private readonly frameConfig = computed(() =>
        resolveWidgetFrameConfig(
            this.widget().frame,
            this.catalog.entryFor(this.type())?.metadata.frame,
        ),
    );

    protected readonly loadedComponent = resource({
        params: () => this.type(),
        loader: ({ params }) => this.loader.load(params),
        debugName: "remoteWidget.loadedComponent",
    });
    protected readonly componentInputs = computed<Record<string, unknown>>(
        () => {
            const widget = this.widget();
            const frame = this.frameConfig();
            const dialog = this.dialog();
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
                collapsible: this.collapsible(),
                collapsed: this.collapsed(),
                hideHeader: frame.hideHeader,
                transparentBackground: frame.transparentBackground,
                onAction: this.forwardAction,
                ...(dialog ? { dialog } : {}),
            };
            return { host: inputs };
        },
        { debugName: "remoteWidget.componentInputs" },
    );

    constructor() {
        let recordedComponent: unknown = null;
        let recordedError: unknown = null;
        effect(
            () => {
                const error = this.loadedComponent.error();
                if (error) {
                    if (error !== recordedError) {
                        recordedError = error;
                        this.usage.record(this.type(), "load-failure");
                    }
                    return;
                }
                const component = this.loadedComponent.value();
                if (component && component !== recordedComponent) {
                    recordedComponent = component;
                    recordedError = null;
                    this.usage.record(this.type(), "render");
                }
            },
            { debugName: "remoteWidget.usage" },
        );
    }

    protected retry(): void {
        this.loadedComponent.reload();
    }
}
