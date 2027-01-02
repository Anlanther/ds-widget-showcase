import type { Order } from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";
import type { BuildChartDemoOptionsOptions } from "../../models/chart-demo.model";
import { subtitleWithContext } from "../../utils/chart-demo-context.utils";
import {
    orderSidePoints,
    orderStatusPoints,
} from "../../utils/chart-demo-data.utils";
import { seriesInteraction } from "../../utils/chart-demo-series.utils";

export function buildPieChartOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    return {
        title: { text: "Order side" },
        subtitle: {
            text: subtitleWithContext("Orders by side", options.context),
        },
        accessibility: {
            description:
                "Pie chart showing the distribution of orders by side.",
        },
        legend: { enabled: true },
        series: [
            {
                id: "side",
                type: "pie",
                name: "Orders",
                data: orderSidePoints(orders),
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
            pie: {
                dataLabels: { enabled: false },
                showInLegend: true,
            },
        },
    };
}

export function buildDonutChartOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    return {
        title: { text: "Order mix" },
        subtitle: {
            text: subtitleWithContext("Orders by status", options.context),
        },
        accessibility: {
            description:
                "Donut chart showing the distribution of orders by status.",
        },
        legend: { enabled: true },
        series: [
            {
                id: "status",
                type: "pie",
                name: "Orders",
                innerSize: "55%",
                data: orderStatusPoints(orders),
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
            pie: {
                dataLabels: { enabled: false },
                showInLegend: true,
            },
        },
    };
}
