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
import type {
    CoreChartMode,
    CoreChartPointSelection,
} from "../../models/core-chart.model";
import { buildCoreChartOptions } from "../../state/core-chart-options";
import { CoreChartStore } from "../../state/core-chart.store";

@Component({
    selector: "app-core-chart-view",
    imports: [WkChart],
    templateUrl: "./core-chart-view.html",
    styleUrl: "./core-chart-view.scss",
})
export class CoreChartView {
    private readonly store = inject(CoreChartStore);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private controller: ChartStateController | undefined;

    readonly mode = input.required<CoreChartMode>();
    readonly chartKey = input.required<string>();
    readonly context = input<Readonly<Record<string, string>> | undefined>(
        undefined,
    );
    readonly pointSelected = output<CoreChartPointSelection>();

    protected readonly loading = this.store.loading;
    protected readonly options = computed<WkChartOptions>(() => {
        const data = this.store.data();
        return buildCoreChartOptions(this.mode(), data, {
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
