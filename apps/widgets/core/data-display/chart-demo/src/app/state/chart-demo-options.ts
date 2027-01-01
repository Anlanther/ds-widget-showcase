import { DateService } from "@date-service/date-service";
import type { InstrumentQuote } from "@instrument-service/instrument-service";
import type { Order, OrderStatus } from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";
import {
    CHART_DEMO_ORDER_STATUS_LABELS,
    CHART_DEMO_ORDER_STATUS_ORDER,
} from "../constants/chart-demo.constants";
import type {
    ChartDemoData,
    ChartDemoMode,
    ChartDemoPointSelection,
} from "../models/chart-demo.model";

export interface BuildChartDemoOptionsOptions {
    readonly onPointSelect?: (selection: ChartDemoPointSelection) => void;
    readonly context?: Readonly<Record<string, string>>;
}

function contextValue(
    context: Readonly<Record<string, string>> | undefined,
    key: string,
): string | undefined {
    const value = context?.[key]?.trim();
    return value && value.length > 0 ? value : undefined;
}

export function chartDemoContextLabel(
    context: Readonly<Record<string, string>> | undefined,
): string | undefined {
    if (!context) {
        return undefined;
    }
    const reference = contextValue(context, "reference");
    const orderId = contextValue(context, "orderId");
    const symbol = contextValue(context, "symbol");
    const instrumentId = contextValue(context, "instrumentId");
    const parts: string[] = [];
    if (reference) {
        parts.push(`Order ${reference}`);
    } else if (orderId) {
        parts.push(`Order ${orderId}`);
    }
    if (symbol) {
        parts.push(symbol);
    } else if (instrumentId) {
        parts.push(instrumentId);
    }
    return parts.length > 0 ? parts.join(" - ") : undefined;
}

function scopeChartDemoData(
    data: ChartDemoData,
    context: Readonly<Record<string, string>> | undefined,
): ChartDemoData {
    if (!context) {
        return data;
    }
    const orderId = contextValue(context, "orderId");
    const instrumentId = contextValue(context, "instrumentId");
    const symbol = contextValue(context, "symbol");
    let orders = data.orders;
    if (orderId) {
        const matched = orders.filter((order) => order.id === orderId);
        if (matched.length > 0) {
            orders = matched;
        }
    } else if (instrumentId) {
        const matched = orders.filter(
            (order) => order.instrumentId === instrumentId,
        );
        if (matched.length > 0) {
            orders = matched;
        }
    }
    let quotes = data.quotes;
    if (instrumentId) {
        const matched = quotes.filter(
            (quote) => quote.instrumentId === instrumentId,
        );
        if (matched.length > 0) {
            quotes = matched;
        }
    } else if (symbol) {
        const matched = quotes.filter((quote) => quote.symbol === symbol);
        if (matched.length > 0) {
            quotes = matched;
        }
    }
    return { orders, quotes };
}

function subtitleWithContext(
    base: string,
    context: Readonly<Record<string, string>> | undefined,
): string {
    const label = chartDemoContextLabel(context);
    return label ? `${base} - ${label}` : base;
}

interface PointClickContext {
    readonly name?: string;
    readonly category?: string;
    readonly y?: number;
    readonly series?: { readonly name?: string };
}

function seriesInteraction(
    callback?: (selection: ChartDemoPointSelection) => void,
): Record<string, unknown> {
    if (!callback) {
        return {};
    }
    return {
        cursor: "pointer",
        point: {
            events: {
                click: function (this: PointClickContext): void {
                    const value =
                        typeof this.y === "number" && Number.isFinite(this.y)
                            ? this.y
                            : 0;
                    callback({
                        seriesName: this.series?.name ?? "",
                        pointName: this.category ?? this.name ?? "",
                        value,
                    });
                },
            },
        },
    };
}

function orderFlowOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    const buckets = new Map<string, number>();
    for (const order of orders) {
        const date = DateService.toISODate(order.createdAt);
        if (!date) {
            continue;
        }
        buckets.set(date, (buckets.get(date) ?? 0) + 1);
    }
    const dates = [...buckets.keys()].sort();
    const categories = dates.map((date) => DateService.format(date, "dd MMM"));
    const data = dates.map((date) => buckets.get(date) ?? 0);
    return {
        title: { text: "Order flow" },
        subtitle: {
            text: subtitleWithContext("Orders placed per day", options.context),
        },
        accessibility: {
            description:
                "Area chart showing the number of orders placed per day.",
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
                type: "area",
                name: "Orders placed",
                data,
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}

function quoteVolumeOptions(
    quotes: readonly InstrumentQuote[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    const sorted = [...quotes].sort((a, b) => b.volume - a.volume);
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

function orderMixOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    const counts = new Map<OrderStatus, number>();
    for (const order of orders) {
        counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
    }
    const data = CHART_DEMO_ORDER_STATUS_ORDER.map((status) => ({
        id: status,
        name: CHART_DEMO_ORDER_STATUS_LABELS[status],
        y: counts.get(status) ?? 0,
    })).filter((point) => point.y > 0);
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
                data,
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

export function buildChartDemoOptions(
    mode: ChartDemoMode,
    data: ChartDemoData,
    options: BuildChartDemoOptionsOptions = {},
): WkChartOptions {
    const scoped = scopeChartDemoData(data, options.context);
    switch (mode) {
        case "order-flow":
            return orderFlowOptions(scoped.orders, options);
        case "quote-volume":
            return quoteVolumeOptions(scoped.quotes, options);
        case "order-mix":
            return orderMixOptions(scoped.orders, options);
    }
}
