import { Component, computed, inject, input, signal } from "@angular/core";
import { DsBadge, DsBanner, DsBannerAction, DsButton } from "@design-system/ui";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import { widgetHostIdentity, widgetStateKey } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import { chartStateKey } from "@widget-kit/chart";
import { CoreChartView } from "./components/core-chart-view/core-chart-view";
import {
    CORE_CHART_CHART_IDS,
    CORE_CHART_MODE_LABELS,
    CORE_CHART_MODES,
    CORE_CHART_STATE_KEY,
} from "./constants/core-chart.constants";
import type {
    CoreChartMode,
    CoreChartPointSelection,
} from "./models/core-chart.model";
import { coreChartContextLabel } from "./state/core-chart-options";
import { CoreChartStore } from "./state/core-chart.store";

@Component({
    selector: "app-core-chart",
    imports: [
        WidgetFrame,
        WidgetFrameHeader,
        DsBadge,
        DsBanner,
        DsBannerAction,
        DsButton,
        CoreChartView,
    ],
    providers: [CoreChartStore],
    templateUrl: "./core-chart.html",
    styleUrl: "./core-chart.scss",
    host: {
        "data-test": "core-chart-root",
    },
})
export class CoreChart {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    protected readonly store = inject(CoreChartStore);
    protected readonly selectedPoint = signal<CoreChartPointSelection | null>(
        null,
        { debugName: "coreChart.selectedPoint" },
    );
    protected readonly modes = CORE_CHART_MODES;
    protected readonly modeLabels = CORE_CHART_MODE_LABELS;
    protected readonly dialogContext = computed(
        () => this.host().dialog?.context,
        { debugName: "coreChart.dialogContext" },
    );
    protected readonly contextLabel = computed(
        () => coreChartContextLabel(this.dialogContext()),
        { debugName: "coreChart.contextLabel" },
    );
    protected readonly chartKeys = computed<
        Readonly<Record<CoreChartMode, string>>
    >(
        () => {
            const host = this.host();
            const parts = {
                appId: host.appId,
                workspaceId: host.workspaceId,
                widgetId: host.widgetId,
            };
            return {
                "order-flow": chartStateKey({
                    ...parts,
                    chartId: CORE_CHART_CHART_IDS["order-flow"],
                }),
                "quote-volume": chartStateKey({
                    ...parts,
                    chartId: CORE_CHART_CHART_IDS["quote-volume"],
                }),
                "order-mix": chartStateKey({
                    ...parts,
                    chartId: CORE_CHART_CHART_IDS["order-mix"],
                }),
            };
        },
        { debugName: "coreChart.chartKeys" },
    );

    constructor() {
        this.store.bindKey(() =>
            widgetStateKey({
                appId: this.identity.appId(),
                workspaceId: this.identity.workspaceId(),
                widgetId: this.identity.widgetId(),
                key: CORE_CHART_STATE_KEY,
            }),
        );
    }

    protected onPointSelected(selection: CoreChartPointSelection): void {
        this.selectedPoint.set(selection);
        const message = `Chart point "${selection.pointName}" in ${selection.seriesName}: ${selection.value}`;
        this.interop.publish(
            createInteropMessage(InteropMessageType.Info, { text: message }),
        );
        this.host().onAction({ type: "notify", message });
    }

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
    }
}
