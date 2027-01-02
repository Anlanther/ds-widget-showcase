import { Component, input, output } from "@angular/core";
import { DsButton } from "@design-system/ui";
import { WkChart, type WkChartOptions } from "@widget-kit/chart";

@Component({
    selector: "app-grid-demo-chart-panel",
    imports: [DsButton, WkChart],
    templateUrl: "./grid-demo-chart-panel.html",
    styleUrl: "./grid-demo-chart-panel.scss",
    host: {
        "data-test": "grid-demo-chart-panel",
    },
})
export class GridDemoChartPanel {
    readonly title = input.required<string>();
    readonly options = input.required<WkChartOptions>();
    readonly loading = input(false);
    readonly testId = input("grid-demo-chart");
    readonly closed = output<void>();
}
