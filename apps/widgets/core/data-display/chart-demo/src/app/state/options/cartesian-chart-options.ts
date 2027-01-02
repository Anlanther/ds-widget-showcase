import type { Order } from "@core-demo-service/core-demo-service";
import type { InstrumentQuote } from "@instrument-service/instrument-service";
import type { WkChartOptions } from "@widget-kit/chart";
import type { BuildChartDemoOptionsOptions } from "../../models/chart-demo.model";
import { subtitleWithContext } from "../../utils/chart-demo-context.utils";
import {
    orderAccountSeries,
    orderFlowSeries,
} from "../../utils/chart-demo-data.utils";
import { seriesInteraction } from "../../utils/chart-demo-series.utils";

export function buildLineChartOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    const { categories, data } = orderFlowSeries(orders);
    return {
        title: { text: "Order flow" },
        subtitle: {
            text: subtitleWithContext("Orders placed per day", options.context),
        },
        accessibility: {
            description:
                "Line chart showing the number of orders placed per day.",
        },
        xAxis: {
            categories,
            title: { text: "Day" },
        },
        yAxis: {
            title: { text: "Orders" },
            allowDecimals: false,
        },
        legend: { enabled: false },
        tooltip: { valueSuffix: " orders" },
        series: [
            {
                id: "orders",
                type: "line",
                name: "Orders placed",
                data,
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}

export function buildColumnChartOptions(
    quotes: readonly InstrumentQuote[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    const sorted = [...quotes].sort((first, second) => second.volume - first.volume);
    return {
        title: { text: "Quote volume" },
        subtitle: {
            text: subtitleWithContext(
                "Traded volume by instrument",
                options.context,
            ),
        },
        accessibility: {
            description:
                "Column chart showing quoted trading volume by instrument symbol.",
        },
        xAxis: {
            categories: sorted.map((quote) => quote.symbol),
            title: { text: "Instrument" },
        },
        yAxis: {
            title: { text: "Volume" },
            labels: { format: "{value:,.0f}" },
        },
        legend: { enabled: false },
        series: [
            {
                id: "volume",
                type: "column",
                name: "Quote volume",
                data: sorted.map((quote) => quote.volume),
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}

export function buildBarChartOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    const { categories, data } = orderAccountSeries(orders);
    return {
        title: { text: "Orders by account" },
        subtitle: {
            text: subtitleWithContext("Order count by account", options.context),
        },
        accessibility: {
            description: "Bar chart showing order count by account.",
        },
        xAxis: {
            categories,
            title: { text: "Account" },
        },
        yAxis: {
            title: { text: "Orders" },
            allowDecimals: false,
        },
        legend: { enabled: false },
        tooltip: { valueSuffix: " orders" },
        series: [
            {
                id: "orders-by-account",
                type: "bar",
                name: "Orders by account",
                data,
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}
