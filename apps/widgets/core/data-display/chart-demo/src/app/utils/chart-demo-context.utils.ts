import type { ChartDemoData } from "../models/chart-demo.model";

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

export function scopeChartDemoData(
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
    return { ...data, orders, quotes };
}

export function subtitleWithContext(
    base: string,
    context: Readonly<Record<string, string>> | undefined,
): string {
    const label = chartDemoContextLabel(context);
    return label ? `${base} - ${label}` : base;
}
