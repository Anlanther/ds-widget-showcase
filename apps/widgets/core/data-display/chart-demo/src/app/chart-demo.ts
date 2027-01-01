import { Component, computed, inject, input, signal } from "@angular/core";
import { DsBanner, DsBannerAction, DsButton } from "@design-system/ui";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import type { CoreDemoPayload } from "@interop/interop";
import { widgetHostIdentity, widgetStateKey } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
import { chartStateKey } from "@widget-kit/chart";
import { ChartDemoView } from "./components/chart-demo-view/chart-demo-view";
import {
    CHART_DEMO_CHART_IDS,
    CHART_DEMO_MODE_LABELS,
    CHART_DEMO_MODES,
    CHART_DEMO_STATE_KEY,
} from "./constants/chart-demo.constants";
import type {
    ChartDemoMode,
    ChartDemoPointSelection,
} from "./models/chart-demo.model";
import { chartDemoContextLabel } from "./state/chart-demo-options";
import { ChartDemoStore } from "./state/chart-demo.store";

@Component({
    selector: "app-chart-demo",
    imports: [WidgetContent, DsBanner, DsBannerAction, DsButton, ChartDemoView],
    providers: [ChartDemoStore],
    templateUrl: "./chart-demo.html",
    styleUrl: "./chart-demo.scss",
    host: {
        "data-test": "chart-demo-root",
    },
})
export class ChartDemo {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    protected readonly store = inject(ChartDemoStore);
    protected readonly selectedPoint = signal<ChartDemoPointSelection | null>(
        null,
        { debugName: "chartDemo.selectedPoint" },
    );
    protected readonly modes = CHART_DEMO_MODES;
    protected readonly modeLabels = CHART_DEMO_MODE_LABELS;
    protected readonly dialogContext = computed(
        () => this.host().dialog?.context,
        { debugName: "chartDemo.dialogContext" },
    );
    protected readonly contextLabel = computed(
        () => chartDemoContextLabel(this.dialogContext()),
        { debugName: "chartDemo.contextLabel" },
    );
    protected readonly chartKeys = computed<
        Readonly<Record<ChartDemoMode, string>>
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
                    chartId: CHART_DEMO_CHART_IDS["order-flow"],
                }),
                "quote-volume": chartStateKey({
                    ...parts,
                    chartId: CHART_DEMO_CHART_IDS["quote-volume"],
                }),
                "order-mix": chartStateKey({
                    ...parts,
                    chartId: CHART_DEMO_CHART_IDS["order-mix"],
                }),
            };
        },
        { debugName: "chartDemo.chartKeys" },
    );

    constructor() {
        this.store.bindKey(() =>
            widgetStateKey({
                appId: this.identity.appId(),
                workspaceId: this.identity.workspaceId(),
                widgetId: this.identity.widgetId(),
                key: CHART_DEMO_STATE_KEY,
            }),
        );
    }

    protected onPointSelected(selection: ChartDemoPointSelection): void {
        this.selectedPoint.set(selection);
        const message = `Chart point "${selection.pointName}" in ${selection.seriesName}: ${selection.value}`;
        const payload: CoreDemoPayload = {
            source: "chart-demo",
            topic: "point-selected",
            detail: message,
        };
        this.interop.publish(
            createInteropMessage(InteropMessageType.CoreDemo, payload),
        );
        this.host().onAction({ type: "notify", message });
    }
}
