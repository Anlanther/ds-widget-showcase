import type {
    Order,
    OrderStatus,
    OrderUpdate,
} from "@core-demo-service/core-demo-service";
import type { GridEditChange } from "@widget-kit/grid";

export function toOrderUpdates(
    changes: readonly GridEditChange<Order>[],
): OrderUpdate[] {
    const updates = new Map<string, OrderUpdate>();
    for (const change of changes) {
        const current = updates.get(change.rowId) ?? { id: change.rowId };
        if (change.colId === "status") {
            updates.set(change.rowId, {
                ...current,
                status: change.newValue as OrderStatus,
            });
        } else if (change.colId === "quantity") {
            updates.set(change.rowId, {
                ...current,
                quantity: Number(change.newValue),
            });
        } else if (change.colId === "limitPrice") {
            const value = change.newValue;
            updates.set(change.rowId, {
                ...current,
                limitPrice:
                    value === null || value === undefined || value === ""
                        ? null
                        : Number(value),
            });
        }
    }
    return Array.from(updates.values());
}
