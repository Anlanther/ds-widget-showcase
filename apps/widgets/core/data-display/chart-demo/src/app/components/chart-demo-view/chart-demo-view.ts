import {
    Component,
    DestroyRef,
    computed,
    inject,
    input,
    output,
} from "@angular/core";
import { WidgetStateService } from "@shared-state/shared-state";
import {
    ChartStateController,
    WkChart,
    type WkChartInstance,
    type WkChartOptions,
} from "@widget-kit/chart";
import { CHART_DEMO_MODE_MODULES } from "../../constants/chart-demo.constants";
import type {
    ChartDemoMode,
    ChartDemoPointSelection,
} from "../../models/chart-demo.model";
import { buildChartDemoOptions } from "../../state/chart-demo-options";
import { ChartDemoStore } from "../../state/chart-demo.store";

@Component({
    selector: "app-chart-demo-view",
    imports: [WkChart],
    templateUrl: "./chart-demo-view.html",
    styleUrl: "./chart-demo-view.scss",
})
export class ChartDemoView {
    private readonly store = inject(ChartDemoStore);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private controller: ChartStateController | undefined;

    readonly mode = input.required<ChartDemoMode>();
    readonly chartKey = input.required<string>();
    readonly context = input<Readonly<Record<string, string>> | undefined>(
        undefined,
    );
    readonly pointSelected = output<ChartDemoPointSelection>();

    protected readonly loading = this.store.loading;
    protected readonly modules = computed(
        () => CHART_DEMO_MODE_MODULES[this.mode()],
        { debugName: "chartDemoView.modules" },
    );
    protected readonly options = computed<WkChartOptions>(() => {
        const data = this.store.data();
        return buildChartDemoOptions(this.mode(), data, {
            onPointSelect: (selection) => this.pointSelected.emit(selection),
            context: this.context(),
        });
    });

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.controller?.dispose();
            this.controller = undefined;
        });
    }

    protected onChartReady(chart: WkChartInstance): void {
        this.controller?.dispose();
        const key = this.chartKey();
        const controller = new ChartStateController({
            chart,
            key,
            widgetStateService: this.widgetStateService,
        });
        controller.restore(this.widgetStateService.stateFor(key));
        this.controller = controller;
    }
}
