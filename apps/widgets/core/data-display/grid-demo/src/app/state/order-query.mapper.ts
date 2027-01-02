import type {
    OrderFilter,
    OrderPageQuery,
    OrderSort,
    OrderSortField,
    OrderTextField,
} from "@core-demo-service/core-demo-service";
import {
    translateAgGridFilterModel,
    type GridFilter,
    type GridQuery,
} from "@widget-kit/grid";

function isOrderTextField(value: string): value is OrderTextField {
    switch (value) {
        case "reference":
        case "instrumentSymbol":
        case "instrumentName":
        case "side":
        case "status":
        case "type":
        case "accountId":
        case "ownerUserId":
            return true;
        default:
            return false;
    }
}

function isOrderNumberField(
    value: string,
): value is "quantity" | "filledQuantity" | "limitPrice" | "averageFillPrice" {
    return (
        value === "quantity" ||
        value === "filledQuantity" ||
        value === "limitPrice" ||
        value === "averageFillPrice"
    );
}

function isOrderSortField(value: string): value is OrderSortField {
    return (
        value === "createdAt" ||
        isOrderTextField(value) ||
        isOrderNumberField(value)
    );
}

function mapGridFilterToOrderFilter(filter: GridFilter): OrderFilter[] {
    if (filter.kind === "text") {
        if (!isOrderTextField(filter.colId)) {
            return [];
        }
        return [
            {
                kind: "text",
                field: filter.colId,
                operator: filter.operator,
                value: filter.value,
            },
        ];
    }
    if (filter.kind === "number") {
        if (!isOrderNumberField(filter.colId)) {
            return [];
        }
        return [
            {
                kind: "number",
                field: filter.colId,
                operator: filter.operator,
                value: filter.value,
                valueTo: filter.valueTo,
            },
        ];
    }
    if (filter.colId !== "createdAt") {
        return [];
    }
    return [
        {
            kind: "date",
            field: "createdAt",
            operator: filter.operator,
            value: filter.value,
            valueTo: filter.valueTo,
        },
    ];
}

export function toOrderPageQuery(query: GridQuery): OrderPageQuery {
    const filters = translateAgGridFilterModel(query.filterModel).flatMap(
        (filter) => mapGridFilterToOrderFilter(filter),
    );
    const sort: OrderSort[] = [];
    for (const item of query.sort) {
        if (isOrderSortField(item.colId)) {
            sort.push({ field: item.colId, direction: item.direction });
        }
    }
    return {
        pageIndex: query.pageIndex,
        pageSize: query.pageSize,
        sort,
        filters,
    };
}
