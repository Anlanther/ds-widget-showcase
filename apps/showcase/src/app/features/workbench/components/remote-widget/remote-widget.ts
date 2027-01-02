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
import type {
    WidgetAction,
    WidgetActionHandler,
    WidgetDialogInputs,
    WidgetFeatureAccess,
    WidgetHostInputs,
} from "@shared-state/shared-state";
import type { WidgetFrameVariant } from "@widget-frame/widget-frame";
import {
    WidgetFrame,
    WidgetHeaderSlotService,
} from "@widget-frame/widget-frame";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import { WidgetUsageService } from "../../../../core/federation/widget-usage.service";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { RemoteWidgetLoader } from "../../services/remote-widget-loader";
import { resolveWidgetFrameConfig } from "../../state/workbench/widget-frame-config";

@Component({
    selector: "app-remote-widget",
    imports: [NgComponentOutlet, WidgetFrame],
    templateUrl: "./remote-widget.html",
    styleUrl: "./remote-widget.scss",
})
export class RemoteWidget {
    private readonly loader = inject(RemoteWidgetLoader);
    private readonly catalog = inject(WidgetCatalog);
    private readonly usage = inject(WidgetUsageService);
    private readonly headerSlots = inject(WidgetHeaderSlotService);

    readonly type = input.required<string>();
    readonly widget = input.required<WorkspaceWidget>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly frameVariant = input<WidgetFrameVariant>("workspace");
    readonly title = input<string | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly collapsible = input<boolean>(true);
    readonly collapsed = input<boolean>(false);
    readonly movable = input<boolean>(false);
    readonly maximized = input<boolean>(false);
    readonly canMaximize = input<boolean>(false);
    readonly canClose = input<boolean>(false);
    readonly readOnly = input<boolean>(false);
    readonly features = input<Readonly<Record<string, WidgetFeatureAccess>>>(
        {},
    );
    readonly dialog = input<WidgetDialogInputs | undefined>(undefined);

    readonly action = output<WidgetAction>();
    readonly edit = output<void>();
    readonly remove = output<void>();
    readonly toggleCollapse = output<void>();
    readonly close = output<void>();
    readonly toggleMaximize = output<void>();
    readonly moveStart = output<PointerEvent>();

    private readonly forwardAction: WidgetActionHandler = (action) => {
        if (this.readOnly()) {
            return;
        }
        this.action.emit(action);
    };

    protected readonly unavailableEntry = computed(() => {
        const entry = this.catalog.entryFor(this.type());
        return entry?.disabled ? entry : undefined;
    });

    protected readonly frameConfig = computed(() =>
        resolveWidgetFrameConfig(
            this.widget().frame,
            this.catalog.entryFor(this.type())?.metadata.frame,
        ),
    );

    protected readonly frameTitle = computed(
        () => this.title() ?? this.widget().metadata.name,
    );
    protected readonly headerTemplate = computed(() => {
        const widget = this.widget();
        return this.headerSlots.template({
            appId: this.appId(),
            workspaceId: this.workspaceId(),
            widgetId: widget.metadata.uuid,
        });
    });

    protected readonly loadedComponent = resource({
        params: () => {
            const entry = this.catalog.entryFor(this.type());
            if (entry) {
                return `${this.type()}@${entry.container}`;
            }
            return this.catalog.loading()
                ? undefined
                : `${this.type()}@missing`;
        },
        loader: () => this.loader.load(this.type()),
        debugName: "remoteWidget.loadedComponent",
    });

    protected readonly loading = computed(
        () =>
            !this.unavailableEntry() &&
            (this.loadedComponent.isLoading() ||
                (!this.loadedComponent.error() &&
                    !this.loadedComponent.value())),
        { debugName: "remoteWidget.loading" },
    );

    protected readonly error = computed(
        () => {
            const unavailable = this.unavailableEntry();
            if (unavailable) {
                return (
                    unavailable.disabledReason ??
                    "This widget is disabled in the active release catalogue."
                );
            }
            if (this.loadedComponent.error()) {
                return `The ${this.type()} widget remote could not be loaded.`;
            }
            return undefined;
        },
        { debugName: "remoteWidget.error" },
    );

    protected readonly showRetry = computed(
        () => !this.unavailableEntry() && Boolean(this.loadedComponent.error()),
        { debugName: "remoteWidget.showRetry" },
    );

    protected readonly remoteComponent = computed(
        () => (this.error() ? undefined : this.loadedComponent.value()),
        { debugName: "remoteWidget.remoteComponent" },
    );

    protected readonly componentInputs = computed<Record<string, unknown>>(
        () => {
            const widget = this.widget();
            const dialog = this.dialog();
            const inputs: WidgetHostInputs = {
                widgetId: widget.metadata.uuid,
                workspaceId: this.workspaceId(),
                appId: this.appId(),
                onAction: this.forwardAction,
                readOnly: this.readOnly(),
                features: this.features(),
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
        if (this.catalog.hasError() || !this.catalog.entryFor(this.type())) {
            this.catalog.reload();
        }
        this.loadedComponent.reload();
    }
}
