import type { InstrumentQuote } from "@instrument-service/instrument-service";
import type { WkChartOptions } from "@widget-kit/chart";
import type { BuildChartDemoOptionsOptions } from "../../models/chart-demo.model";
import { subtitleWithContext } from "../../utils/chart-demo-context.utils";
import {
    quoteBubblePoints,
    quoteScatterPoints,
} from "../../utils/chart-demo-data.utils";
import { seriesInteraction } from "../../utils/chart-demo-series.utils";

export function buildScatterChartOptions(
    quotes: readonly InstrumentQuote[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    return {
        title: { text: "Quote scatter" },
        subtitle: {
            text: subtitleWithContext(
                "Quote change against volume",
                options.context,
            ),
        },
        accessibility: {
            description:
                "Scatter plot showing quote percentage change against trading volume.",
        },
        xAxis: {
            title: { text: "Change (%)" },
            labels: { format: "{value}%" },
        },
        yAxis: {
            title: { text: "Volume" },
            labels: { format: "{value:,.0f}" },
        },
        legend: { enabled: false },
        series: [
            {
                id: "quote-scatter",
                type: "scatter",
                name: "Quote change vs volume",
                data: quoteScatterPoints(quotes),
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}

export function buildBubbleChartOptions(
    quotes: readonly InstrumentQuote[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    return {
        title: { text: "Quote bubble" },
        subtitle: {
            text: subtitleWithContext(
                "Change, volume, and bid/ask spread",
                options.context,
            ),
        },
        accessibility: {
            description:
                "Bubble chart showing quote percentage change, trading volume, and bid/ask spread.",
        },
        xAxis: {
            title: { text: "Change (%)" },
            labels: { format: "{value}%" },
        },
        yAxis: {
            title: { text: "Volume" },
            labels: { format: "{value:,.0f}" },
        },
        legend: { enabled: false },
        tooltip: {
            pointFormat:
                "<b>{point.name}</b><br/>Change: {point.x:.2f}%<br/>Volume: {point.y:,.0f}<br/>Spread: {point.z:,.0f}",
        },
        series: [
            {
                id: "quote-bubble",
                type: "bubble",
                name: "Quote spread",
                data: quoteBubblePoints(quotes),
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}
