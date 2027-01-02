export type OrderSide = "buy" | "sell";

export type OrderType = "market" | "limit" | "stop";

export type OrderStatus =
    "open" | "partiallyFilled" | "filled" | "cancelled" | "rejected";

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

export interface OrderQueryOptions {
    readonly simulateFailure?: boolean;
}

export interface FilterOption {
    readonly value: string;
    readonly label: string;
}

export interface FilterOptionQueryOptions {
    readonly simulateFailure?: boolean;
}

export interface OrderStatusUpdate {
    readonly status: OrderStatus;
    readonly filledQuantity?: number;
    readonly averageFillPrice?: number | null;
}

export type OrderTextField =
    | "reference"
    | "instrumentSymbol"
    | "instrumentName"
    | "side"
    | "status"
    | "type"
    | "accountId"
    | "ownerUserId";

export type OrderNumberField =
    "quantity" | "filledQuantity" | "limitPrice" | "averageFillPrice";

export type OrderSortField = OrderTextField | OrderNumberField | "createdAt";

export interface OrderSort {
    readonly field: OrderSortField;
    readonly direction: "asc" | "desc";
}

export type OrderFilter =
    | {
          readonly kind: "text";
          readonly field: OrderTextField;
          readonly operator:
              | "contains"
              | "notContains"
              | "equals"
              | "notEqual"
              | "startsWith"
              | "endsWith"
              | "blank"
              | "notBlank";
          readonly value?: string;
      }
    | {
          readonly kind: "number";
          readonly field: OrderNumberField;
          readonly operator:
              | "equals"
              | "notEqual"
              | "lessThan"
              | "lessThanOrEqual"
              | "greaterThan"
              | "greaterThanOrEqual"
              | "inRange";
          readonly value: number;
          readonly valueTo?: number;
      }
    | {
          readonly kind: "date";
          readonly field: "createdAt";
          readonly operator:
              "equals" | "notEqual" | "lessThan" | "greaterThan" | "inRange";
          readonly value: string;
          readonly valueTo?: string;
      };

export interface OrderPageQuery {
    readonly pageIndex: number;
    readonly pageSize: number;
    readonly sort?: readonly OrderSort[];
    readonly filters?: readonly OrderFilter[];
}

export interface OrderPage {
    readonly rows: readonly Order[];
    readonly total: number;
}

export interface OrderUpdate {
    readonly id: string;
    readonly status?: OrderStatus;
    readonly quantity?: number;
    readonly limitPrice?: number | null;
}

export interface SaveOrdersOptions {
    readonly simulateFailure?: boolean;
}

export type OrderActivityWeekday = "mon" | "tue" | "wed" | "thu" | "fri";

export type OrderActivitySession =
    "preOpen" | "morning" | "afternoon" | "close";

export interface OrderActivityCell {
    readonly weekday: OrderActivityWeekday;
    readonly session: OrderActivitySession;
    readonly orders: number;
}
