import type { OrderActivityCell } from "../core-demo-service.types";

const MOCK_ORDER_ACTIVITY: readonly OrderActivityCell[] = [
    { weekday: "mon", session: "preOpen", orders: 4 },
    { weekday: "mon", session: "morning", orders: 14 },
    { weekday: "mon", session: "afternoon", orders: 11 },
    { weekday: "mon", session: "close", orders: 7 },
    { weekday: "tue", session: "preOpen", orders: 5 },
    { weekday: "tue", session: "morning", orders: 18 },
    { weekday: "tue", session: "afternoon", orders: 13 },
    { weekday: "tue", session: "close", orders: 6 },
    { weekday: "wed", session: "preOpen", orders: 6 },
    { weekday: "wed", session: "morning", orders: 21 },
    { weekday: "wed", session: "afternoon", orders: 16 },
    { weekday: "wed", session: "close", orders: 8 },
    { weekday: "thu", session: "preOpen", orders: 4 },
    { weekday: "thu", session: "morning", orders: 16 },
    { weekday: "thu", session: "afternoon", orders: 14 },
    { weekday: "thu", session: "close", orders: 9 },
    { weekday: "fri", session: "preOpen", orders: 3 },
    { weekday: "fri", session: "morning", orders: 12 },
    { weekday: "fri", session: "afternoon", orders: 10 },
    { weekday: "fri", session: "close", orders: 5 },
];

export function createMockOrderActivity(): readonly OrderActivityCell[] {
    return MOCK_ORDER_ACTIVITY.map((cell) => ({ ...cell }));
}
