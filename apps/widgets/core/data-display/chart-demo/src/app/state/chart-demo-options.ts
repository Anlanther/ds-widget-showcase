import type { WkChartOptions } from "@widget-kit/chart";
import type {
    BuildChartDemoOptionsOptions,
    ChartDemoData,
    ChartDemoMode,
} from "../models/chart-demo.model";
import { scopeChartDemoData } from "../utils/chart-demo-context.utils";
import {
    buildBarChartOptions,
    buildColumnChartOptions,
    buildLineChartOptions,
} from "./options/cartesian-chart-options";
import { buildHeatmapChartOptions } from "./options/heatmap-chart-options";
import {
    buildDonutChartOptions,
    buildPieChartOptions,
} from "./options/part-to-whole-chart-options";
import { buildGaugeChartOptions } from "./options/radial-chart-options";
import {
    buildBubbleChartOptions,
    buildScatterChartOptions,
} from "./options/xy-chart-options";

export type { BuildChartDemoOptionsOptions } from "../models/chart-demo.model";

export function buildChartDemoOptions(
    mode: ChartDemoMode,
    data: ChartDemoData,
    options: BuildChartDemoOptionsOptions = {},
): WkChartOptions {
    const scoped = scopeChartDemoData(data, options.context);
    switch (mode) {
        case "line":
            return buildLineChartOptions(scoped.orders, options);
        case "column":
            return buildColumnChartOptions(scoped.quotes, options);
        case "bar":
            return buildBarChartOptions(scoped.orders, options);
        case "pie":
            return buildPieChartOptions(scoped.orders, options);
        case "donut":
            return buildDonutChartOptions(scoped.orders, options);
        case "gauge":
            return buildGaugeChartOptions(scoped.orders, options);
        case "bubble":
            return buildBubbleChartOptions(scoped.quotes, options);
        case "scatter":
            return buildScatterChartOptions(scoped.quotes, options);
        case "heatmap":
            return buildHeatmapChartOptions(scoped.activity, options);
    }
}
