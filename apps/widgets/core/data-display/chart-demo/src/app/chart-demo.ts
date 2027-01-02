import { Component, computed, inject, input, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import type { ChartReportRecord } from "@core-demo-service/core-demo-service";
import {
    DsSelect,
    type DsSelectOption,
    type DsSelectValue,
} from "@design-system/forms";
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
import { ChartDemoScheduleReportDialog } from "./components/chart-demo-schedule-report-dialog/chart-demo-schedule-report-dialog";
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
import { chartDemoContextLabel } from "./utils/chart-demo-context.utils";
import { ChartDemoStore } from "./state/chart-demo.store";

@Component({
    selector: "app-chart-demo",
    imports: [
        WidgetContent,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsSelect,
        ChartDemoScheduleReportDialog,
        ChartDemoView,
    ],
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
    protected readonly reportOpen = signal(false, {
        debugName: "chartDemo.reportOpen",
    });
    protected readonly reportMessage = signal<string | null>(null, {
        debugName: "chartDemo.reportMessage",
    });
    protected readonly modes = CHART_DEMO_MODES;
    protected readonly modeOptions: readonly DsSelectOption[] =
        CHART_DEMO_MODES.map((mode) => ({
            value: mode,
            label: CHART_DEMO_MODE_LABELS[mode],
            testId: `chart-demo-mode-${mode}`,
        }));
    protected readonly dialogContext = computed(
        () => this.host().dialog?.context,
        { debugName: "chartDemo.dialogContext" },
    );
    protected readonly contextLabel = computed(
        () => chartDemoContextLabel(this.dialogContext()),
        { debugName: "chartDemo.contextLabel" },
    );
    protected readonly quoteSymbols = computed<readonly string[]>(
        () => {
            const symbols = this.store
                .data()
                .quotes.map((quote) => quote.symbol);
            return [...new Set(symbols)];
        },
        { debugName: "chartDemo.quoteSymbols" },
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
            const keys = {} as Record<ChartDemoMode, string>;
            for (const mode of CHART_DEMO_MODES) {
                keys[mode] = chartStateKey({
                    ...parts,
                    chartId: CHART_DEMO_CHART_IDS[mode],
                });
            }
            return keys;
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

    protected onModeChanged(value: DsSelectValue): void {
        if (
            typeof value !== "string" ||
            !CHART_DEMO_MODES.includes(value as ChartDemoMode)
        ) {
            return;
        }
        this.store.setMode(value as ChartDemoMode);
    }

    protected onReportSaved(record: ChartReportRecord): void {
        this.reportOpen.set(false);
        const nextRun = DateService.format(
            record.nextRunAt,
            "dd MMM yyyy HH:mm",
        );
        const message = `Report "${record.name}" scheduled for ${nextRun}`;
        this.reportMessage.set(message);
        this.host().onAction({ type: "notify", message });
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
