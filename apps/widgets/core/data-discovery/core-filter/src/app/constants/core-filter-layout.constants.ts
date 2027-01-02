import type { CoreFilterLayoutMode } from "../models/core-filter-layout.model";
import type { CoreFilterKey } from "../models/core-filter-option.model";

export const CORE_FILTER_LAYOUT_STATE_KEY = "layout";

export const CORE_FILTER_LAYOUT_SCHEMA_VERSION = 1;

export const CORE_FILTER_LAYOUT_MODES: readonly CoreFilterLayoutMode[] = [
    "vertical",
    "horizontal",
];

export const CORE_FILTER_DEFAULT_LAYOUT_MODE: CoreFilterLayoutMode = "vertical";

export const CORE_FILTER_LAYOUT_STATE_DEFAULT = {
    layoutMode: CORE_FILTER_DEFAULT_LAYOUT_MODE,
} as const;

export interface CoreFilterHorizontalSizing {
    /** Minimum item width as a multiple of `--ds-size-base`. */
    readonly minUnits: number;
    /** Maximum item width as a multiple of `--ds-size-base`. */
    readonly maxUnits: number;
}

export const CORE_FILTER_HORIZONTAL_SIZING: Readonly<
    Record<CoreFilterKey, CoreFilterHorizontalSizing>
> = {
    country: { minUnits: 12, maxUnits: 22 },
    date: { minUnits: 12, maxUnits: 18 },
    industry: { minUnits: 11, maxUnits: 18 },
    company: { minUnits: 12, maxUnits: 22 },
    rating: { minUnits: 9, maxUnits: 14 },
};

export const CORE_FILTER_LAYOUT_COPY = {
    layoutGroupLabel: "Filter layout",
    verticalLabel: "Stacked layout",
    horizontalLabel: "Horizontal layout",
} as const;
