export type OrderSide = "buy" | "sell";

export type OrderType = "market" | "limit" | "stop";

export type OrderStatus =
    | "open"
    | "partiallyFilled"
    | "filled"
    | "cancelled"
    | "rejected";

export interface Order {
    readonly id: string;
    readonly reference: string;
    readonly instrumentId: string;
    readonly instrumentSymbol: string;
    readonly instrumentName: string;
    readonly side: OrderSide;
    readonly type: OrderType;
    readonly status: OrderStatus;
    readonly quantity: number;
    readonly filledQuantity: number;
    readonly limitPrice: number | null;
    readonly averageFillPrice: number | null;
    readonly currency: string;
    readonly accountId: string;
    readonly ownerUserId: string;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface OrderQuery {
    readonly search?: string;
    readonly side?: OrderSide;
    readonly status?: OrderStatus;
    readonly instrumentId?: string;
    readonly accountId?: string;
    readonly ownerUserId?: string;
}

export interface OrderStatusUpdate {
    readonly status: OrderStatus;
    readonly filledQuantity?: number;
    readonly averageFillPrice?: number | null;
}
