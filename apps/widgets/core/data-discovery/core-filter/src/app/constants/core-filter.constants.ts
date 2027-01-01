import type { CoreFilterWidgetState } from "../models/core-filter-widget.model";

export const CORE_FILTER_DEFAULT_STATE: CoreFilterWidgetState = {
    activeFilters: {},
};

export const CORE_FILTER_STATE_SCHEMA_VERSION = 1;

export const CORE_FILTER_STATE_KEY = "filters";

export const CORE_FILTER_COPY = {
    addFilterLabel: "Add filter",
    addFilterPlaceholder: "Choose a filter",
    allFiltersAddedPlaceholder: "All filters added",
    clearAllLabel: "Clear all",
    noFiltersHeading: "No active filters",
    noFiltersDescription:
        "Add a filter to start refining results, then set its values.",
    broadcastLabel: "Broadcast filters",
    configDemosHeading: "Config demos",
    configGridLabel: "Broadcast grid config",
    configChartLabel: "Broadcast chart config",
    retryLabel: "Retry",
} as const;

export const CORE_FILTER_OPTION_COPY = {
    countryLoadingLabel: "Loading countries",
    countryLoadingText: "Loading countries...",
    industryLoadingLabel: "Loading industries",
    industryLoadingText: "Loading industries...",
    optionsErrorHeading: "Options unavailable",
} as const;
