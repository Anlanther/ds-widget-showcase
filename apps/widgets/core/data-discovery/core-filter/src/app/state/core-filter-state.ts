import type {
    CoreFilterKey,
    CoreFilterValueMap,
    CoreSavedFilters,
} from "../models/core-filter-option.model";
import { isCoreFilterWidgetState } from "../models/core-filter-widget.model";
import type { CoreFilterWidgetState } from "../models/core-filter-widget.model";

type MutableCoreSavedFilters = {
    -readonly [K in keyof CoreFilterValueMap]?: CoreFilterValueMap[K];
};

export function normalizeCoreSavedFilters(
    state: CoreFilterWidgetState | undefined,
): CoreSavedFilters {
    if (!state || !isCoreFilterWidgetState(state)) {
        return {};
    }
    return cloneCoreSavedFilters(state.activeFilters);
}

export function cloneCoreSavedFilters(
    filters: CoreSavedFilters,
): CoreSavedFilters {
    return {
        ...(filters.country === undefined
            ? {}
            : { country: [...filters.country] }),
        ...(filters.date === undefined ? {} : { date: filters.date }),
        ...(filters.industry === undefined
            ? {}
            : { industry: filters.industry }),
        ...(filters.company === undefined
            ? {}
            : { company: [...filters.company] }),
        ...(filters.rating === undefined
            ? {}
            : { rating: { ...filters.rating } }),
    };
}

export function withCoreFilterValue<K extends CoreFilterKey>(
    filters: CoreSavedFilters,
    key: K,
    value: CoreFilterValueMap[K],
): CoreSavedFilters {
    const next: MutableCoreSavedFilters = { ...filters };
    next[key] = value;
    return next;
}

export function withoutCoreFilter(
    filters: CoreSavedFilters,
    key: CoreFilterKey,
): CoreSavedFilters {
    const next: MutableCoreSavedFilters = { ...filters };
    delete next[key];
    return next;
}
