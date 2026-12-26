import type {
    CoreFilterConfig,
    CoreFilterKey,
    CoreFilterValueMap,
    CoreRatingValue,
} from "../models/core-filter-option.model";

export const CORE_FILTER_CONFIGS: Readonly<
    Record<CoreFilterKey, CoreFilterConfig>
> = {
    country: { displayName: "Country", expanded: true },
    date: { displayName: "Date" },
    industry: { displayName: "Industry" },
    company: { displayName: "Company" },
    rating: { displayName: "Rating" },
};

export const CORE_FILTER_DEFAULT_RATING: CoreRatingValue = {
    a: false,
    b: false,
    c: false,
};

export const CORE_FILTER_DEFAULT_FACTORIES: {
    readonly [K in CoreFilterKey]: () => CoreFilterValueMap[K];
} = {
    country: () => [],
    date: () => null,
    industry: () => "",
    company: () => [],
    rating: () => ({ ...CORE_FILTER_DEFAULT_RATING }),
};
