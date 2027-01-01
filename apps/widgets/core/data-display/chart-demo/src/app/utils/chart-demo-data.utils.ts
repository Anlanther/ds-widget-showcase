import { DateService } from "@date-service/date-service";
import type {
    Order,
    OrderActivityCell,
    OrderActivitySession,
    OrderActivityWeekday,
    OrderSide,
    OrderStatus,
} from "@core-demo-service/core-demo-service";
import type { InstrumentQuote } from "@instrument-service/instrument-service";
import {
    CHART_DEMO_ACTIVITY_SESSIONS,
    CHART_DEMO_ACTIVITY_SESSION_LABELS,
    CHART_DEMO_ACTIVITY_WEEKDAYS,
    CHART_DEMO_ACTIVITY_WEEKDAY_LABELS,
    CHART_DEMO_ORDER_SIDE_LABELS,
    CHART_DEMO_ORDER_SIDE_ORDER,
    CHART_DEMO_ORDER_STATUS_LABELS,
    CHART_DEMO_ORDER_STATUS_ORDER,
} from "../constants/chart-demo.constants";

export interface ChartDemoPointDatum {
    readonly id: string;
    readonly name: string;
    readonly x?: number;
    readonly y?: number;
    readonly z?: number;
    readonly value?: number;
}

export function orderFlowSeries(orders: readonly Order[]): {
    readonly categories: string[];
    readonly data: number[];
} {
    const buckets = new Map<string, number>();
    for (const order of orders) {
        const date = DateService.toISODate(order.createdAt);
        if (!date) {
            continue;
        }
        buckets.set(date, (buckets.get(date) ?? 0) + 1);
    }
    const dates = [...buckets.keys()].sort();
    return {
        categories: dates.map((date) => DateService.format(date, "dd MMM")),
        data: dates.map((date) => buckets.get(date) ?? 0),
    };
}

export function orderStatusPoints(
    orders: readonly Order[],
): ChartDemoPointDatum[] {
    const counts = new Map<OrderStatus, number>();
    for (const order of orders) {
        counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
    }
    return CHART_DEMO_ORDER_STATUS_ORDER.map((status) => ({
        id: status,
        name: CHART_DEMO_ORDER_STATUS_LABELS[status],
        y: counts.get(status) ?? 0,
    })).filter((point) => (point.y ?? 0) > 0);
}

export function orderSidePoints(
    orders: readonly Order[],
): ChartDemoPointDatum[] {
    const counts = new Map<OrderSide, number>();
    for (const order of orders) {
        counts.set(order.side, (counts.get(order.side) ?? 0) + 1);
    }
    return CHART_DEMO_ORDER_SIDE_ORDER.map((side) => ({
        id: side,
        name: CHART_DEMO_ORDER_SIDE_LABELS[side],
        y: counts.get(side) ?? 0,
    })).filter((point) => (point.y ?? 0) > 0);
}

export function orderAccountSeries(orders: readonly Order[]): {
    readonly categories: string[];
    readonly data: number[];
} {
    const counts = new Map<string, number>();
    for (const order of orders) {
        counts.set(order.accountId, (counts.get(order.accountId) ?? 0) + 1);
    }
    const entries = [...counts.entries()].sort(
        (first, second) =>
            second[1] - first[1] || first[0].localeCompare(second[0]),
    );
    return {
        categories: entries.map(([accountId]) => accountId),
        data: entries.map(([, count]) => count),
    };
}

export function orderFillRate(orders: readonly Order[]): number {
    let total = 0;
    let filled = 0;
    for (const order of orders) {
        total += order.quantity;
        filled += order.filledQuantity;
    }
    if (total <= 0) {
        return 0;
    }
    return Math.round((filled / total) * 1000) / 10;
}

export function quoteScatterPoints(
    quotes: readonly InstrumentQuote[],
): ChartDemoPointDatum[] {
    return quotes.map((quote) => ({
        id: quote.instrumentId,
        name: quote.symbol,
        x: quote.changePercent,
        y: quote.volume,
    }));
}

export function quoteBubblePoints(
    quotes: readonly InstrumentQuote[],
): ChartDemoPointDatum[] {
    return quotes.map((quote) => ({
        id: quote.instrumentId,
        name: quote.symbol,
        x: quote.changePercent,
        y: quote.volume,
        z: Math.max(
            Math.abs(quote.ask - quote.bid) * quote.volume,
            1,
        ),
    }));
}

export function orderActivityPoints(
    activity: readonly OrderActivityCell[],
): ChartDemoPointDatum[] {
    const weekdayIndex = new Map<OrderActivityWeekday, number>(
        CHART_DEMO_ACTIVITY_WEEKDAYS.map(
            (weekday, index): [OrderActivityWeekday, number] => [
                weekday,
                index,
            ],
        ),
    );
    const sessionIndex = new Map<OrderActivitySession, number>(
        CHART_DEMO_ACTIVITY_SESSIONS.map(
            (session, index): [OrderActivitySession, number] => [
                session,
                index,
            ],
        ),
    );
    return activity.map((cell) => ({
        id: `${cell.weekday}:${cell.session}`,
        name: `${CHART_DEMO_ACTIVITY_WEEKDAY_LABELS[cell.weekday]} ${CHART_DEMO_ACTIVITY_SESSION_LABELS[cell.session]}`,
        x: weekdayIndex.get(cell.weekday) ?? 0,
        y: sessionIndex.get(cell.session) ?? 0,
        value: cell.orders,
    }));
}
