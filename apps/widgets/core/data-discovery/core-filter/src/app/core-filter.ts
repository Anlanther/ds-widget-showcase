import {
    Component,
    computed,
    effect,
    inject,
    input,
    viewChild,
} from "@angular/core";
import type { TemplateRef } from "@angular/core";
import { DsButton, DsEmptyState } from "@design-system/ui";
import { DsInline } from "@design-system/layout";
import { DEFAULT_WIDGET_FEATURE_ACCESS } from "@shared-state/shared-state";
import type { WidgetFeatureAccess } from "@shared-state/shared-state";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import {
    CORE_DEMO_CONFIG_CHART_ENDPOINT,
    CORE_DEMO_CONFIG_GRID_ENDPOINT,
} from "@core-demo-service/core-demo-service";
import {
    SharedStateService,
    widgetHostIdentity,
    widgetStateKey,
} from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import {
    WidgetContent,
    WidgetContentFooter,
    WidgetHeaderSlotService,
} from "@widget-frame/widget-frame";
import { CoreFilterHeader } from "./components/filter-header/filter-header";
import { CoreFilterLayoutHorizontal } from "./components/filter-layout-horizontal/filter-layout-horizontal";
import { CoreFilterLayoutVertical } from "./components/filter-layout-vertical/filter-layout-vertical";
import {
    CORE_FILTER_COPY,
    CORE_FILTER_STATE_KEY,
} from "./constants/core-filter.constants";
import { CORE_FILTER_LAYOUT_STATE_KEY } from "./constants/core-filter-layout.constants";
import {
    CORE_FILTER_FEATURE_SAVE_STATES,
    CORE_FILTER_SNAPSHOTS_STATE_KEY,
} from "./constants/core-filter-snapshots.constants";
import type { CoreFilterWidgetState } from "./models/core-filter-widget.model";
import { CoreFilterStore } from "./state/core-filter.store";

@Component({
    selector: "app-core-filter",
    imports: [
        WidgetContent,
        WidgetContentFooter,
        DsButton,
        DsEmptyState,
        DsInline,
        CoreFilterHeader,
        CoreFilterLayoutHorizontal,
        CoreFilterLayoutVertical,
    ],
    providers: [CoreFilterStore],
    templateUrl: "./core-filter.html",
    styleUrl: "./core-filter.scss",
    host: {
        "data-test": "cfilter-root",
    },
})
export class CoreFilter {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly sharedState = inject(SharedStateService);
    private readonly interop = injectInterop(this.identity);
    private readonly headerSlots = inject(WidgetHeaderSlotService);
    private readonly frameHeaderTemplate =
        viewChild<TemplateRef<unknown>>("frameHeader");

    protected readonly store = inject(CoreFilterStore);
    protected readonly copy = CORE_FILTER_COPY;
    protected readonly gridConfigEndpoint = CORE_DEMO_CONFIG_GRID_ENDPOINT;
    protected readonly chartConfigEndpoint = CORE_DEMO_CONFIG_CHART_ENDPOINT;
    protected readonly snapshotFeature = computed<WidgetFeatureAccess>(() => {
        const feature =
            this.host().features?.[CORE_FILTER_FEATURE_SAVE_STATES] ??
            DEFAULT_WIDGET_FEATURE_ACCESS;
        if (this.host().readOnly) {
            return { ...feature, create: false, update: false, delete: false };
        }
        if (!feature.enabled || !feature.read) {
            return {
                enabled: feature.enabled,
                read: false,
                create: false,
                update: false,
                delete: false,
            };
        }
        return feature;
    });
    protected readonly canShowSnapshots = computed(
        () => !this.host().dialog && this.snapshotFeature().read,
        { debugName: "coreFilter.canShowSnapshots" },
    );

    constructor() {
        this.store.bindHostState(
            this.sharedState.selectWidgetState<CoreFilterWidgetState>(
                this.identity.widgetId,
                this.identity.workspaceId,
            ),
            {
                filters: () =>
                    widgetStateKey({
                        appId: this.identity.appId(),
                        workspaceId: this.identity.workspaceId(),
                        widgetId: this.identity.widgetId(),
                        key: CORE_FILTER_STATE_KEY,
                    }),
                snapshots: () =>
                    widgetStateKey({
                        appId: this.identity.appId(),
                        workspaceId: this.identity.workspaceId(),
                        widgetId: this.identity.widgetId(),
                        key: CORE_FILTER_SNAPSHOTS_STATE_KEY,
                    }),
                layout: () =>
                    widgetStateKey({
                        appId: this.identity.appId(),
                        workspaceId: this.identity.workspaceId(),
                        widgetId: this.identity.widgetId(),
                        key: CORE_FILTER_LAYOUT_STATE_KEY,
                    }),
            },
        );
        effect((onCleanup) => {
            const template = this.frameHeaderTemplate();
            if (!template) {
                return;
            }
            const unregister = this.headerSlots.register(
                {
                    appId: this.identity.appId(),
                    workspaceId: this.identity.workspaceId(),
                    widgetId: this.identity.widgetId(),
                },
                template,
            );
            onCleanup(unregister);
        });
    }

    protected broadcastFilters(): void {
        const text = this.store.broadcastText();
        if (!text) {
            return;
        }
        this.interop.publish(
            createInteropMessage(InteropMessageType.Info, { text }),
        );
        this.host().onAction({ type: "notify", message: text });
    }

    protected broadcastConfigEndpoint(url: string): void {
        this.interop.publish(
            createInteropMessage(InteropMessageType.ConfigEndpoint, { url }),
        );
        this.host().onAction({
            type: "notify",
            message: `Config endpoint ${url}`,
        });
    }
}
