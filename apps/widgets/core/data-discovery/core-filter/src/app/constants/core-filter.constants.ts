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
        "Add a filter to start refining results, then expand a filter to set its values.",
    broadcastLabel: "Broadcast filters",
} as const;
