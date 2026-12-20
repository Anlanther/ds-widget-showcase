import { CORE_FILTER_KEYS } from "../constants/core-filter-keys.constants";
import { isCoreFilterValue } from "./core-filter-option.model";
import type { CoreSavedFilters } from "./core-filter-option.model";

export interface CoreFilterWidgetState {
    readonly activeFilters: CoreSavedFilters;
}

export function isCoreFilterWidgetState(
    value: unknown,
): value is CoreFilterWidgetState {
    if (!isRecord(value)) {
        return false;
    }
    return isCoreSavedFilters(value["activeFilters"]);
}

export function isCoreSavedFilters(value: unknown): value is CoreSavedFilters {
    if (!isRecord(value)) {
        return false;
    }
    return CORE_FILTER_KEYS.every((key) => {
        const filterValue = value[key];
        return filterValue === undefined || isCoreFilterValue(key, filterValue);
    });
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}
