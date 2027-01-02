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
    readonly side?: OrderSide;
    readonly type?: OrderType;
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

export interface OrderAccount {
    readonly id: string;
    readonly label: string;
    readonly currency: string;
    readonly buyingPower: number;
    readonly maxOrderValue: number;
}

export interface OrderAllocationTargetNode {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly OrderAllocationTargetNode[];
}

export type OrderExecutionMode = "immediate" | "scheduled" | "recurring";

export type OrderRecurrenceFrequency = "daily" | "weekly" | "monthly";

export interface OrderScheduleConfiguration {
    readonly mode: OrderExecutionMode;
    readonly startDate?: string;
    readonly startTime?: string;
    readonly frequency?: OrderRecurrenceFrequency;
    readonly interval?: number;
    readonly activeFrom?: string;
    readonly activeTo?: string;
}

export interface OrderAllocationConfiguration {
    readonly splitEnabled: boolean;
    readonly accountId?: string;
    readonly targets?: readonly string[];
    readonly selectedTargetId?: string;
    readonly requiresApproval: boolean;
    readonly approverId?: string;
    readonly riskThreshold?: number;
}

export interface OrderConfiguration {
    readonly schedule: OrderScheduleConfiguration;
    readonly allocation: OrderAllocationConfiguration;
}

export interface RoutingVenue {
    readonly id: string;
    readonly name: string;
}

export interface AccountRoutingProfile {
    readonly accountId: string;
    readonly defaultVenueId: string;
    readonly venues: readonly RoutingVenue[];
}

export interface VenueCapabilities {
    readonly venueId: string;
    readonly venueName: string;
    readonly supportedOrderTypes: readonly OrderType[];
    readonly supportsScheduled: boolean;
    readonly cutOffTime: string;
    readonly minQuantity: number;
    readonly maxQuantity: number;
    readonly feeBps: number;
    readonly settlementDays: number;
    readonly requiresSettlementDate: boolean;
    readonly referencePrice: number;
}

export interface OrderRoutingPreviewRequest {
    readonly orderId: string;
    readonly accountId: string;
    readonly venueId: string;
    readonly quantity: number;
    readonly limitPrice: number | null;
    readonly scheduledAt?: string;
    readonly settlementDate?: string;
    readonly overrideOrderType?: boolean;
}

export interface OrderRoutingPreview {
    readonly estimatedNotional: number;
    readonly estimatedFee: number;
    readonly maxTradableQuantity: number;
    readonly warnings: readonly string[];
}

export type OrderRoutingSubmission = OrderRoutingPreviewRequest;

export interface OrderRoutingRecord {
    readonly orderId: string;
    readonly accountId: string;
    readonly venueId: string;
    readonly quantity: number;
    readonly limitPrice: number | null;
    readonly scheduledAt?: string;
    readonly settlementDate?: string;
    readonly submittedAt: string;
}

export interface OrderRoutingResult {
    readonly order: Order;
    readonly routing: OrderRoutingRecord;
}
