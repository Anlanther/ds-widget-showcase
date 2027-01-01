import type { CoreFilterWidgetState } from "../../src/app/models/core-filter-widget.model";

export const CORE_FILTER_FIXTURE_STATE: CoreFilterWidgetState = {
    activeFilters: {
        country: ["United States", "Germany"],
        date: "2026-12-16",
        industry: "Technology",
        company: ["Apple", "Microsoft"],
        rating: { a: true, b: false, c: true },
    },
};
