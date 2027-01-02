import {
    createMockDemoOrders,
    type Order,
    type OrderPage,
    type OrderPageQuery,
    type OrderUpdate,
} from "@core-demo-service/core-demo-service";

export const GRID_DEMO_FIXTURE_ORDERS: readonly Order[] =
    createMockDemoOrders();

export function sliceOrdersPage(query: OrderPageQuery): OrderPage {
    const start = query.pageIndex * query.pageSize;
    return {
        rows: GRID_DEMO_FIXTURE_ORDERS.slice(start, start + query.pageSize),
        total: GRID_DEMO_FIXTURE_ORDERS.length,
    };
}

export function applyOrderUpdates(
    updates: readonly OrderUpdate[],
): readonly Order[] {
    return GRID_DEMO_FIXTURE_ORDERS.map((order) => {
        const update = updates.find((item) => item.id === order.id);
        if (!update) {
            return order;
        }
        return {
            ...order,
            ...(update.side !== undefined ? { side: update.side } : {}),
            ...(update.type !== undefined ? { type: update.type } : {}),
            ...(update.status !== undefined ? { status: update.status } : {}),
            ...(update.quantity !== undefined
                ? { quantity: update.quantity }
                : {}),
            ...(update.limitPrice !== undefined
                ? { limitPrice: update.limitPrice }
                : {}),
        };
    });
}
