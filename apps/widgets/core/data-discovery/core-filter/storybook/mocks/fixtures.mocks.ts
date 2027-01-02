import type { CoreFilterLayoutState } from "../../src/app/models/core-filter-layout.model";
import type { CoreFilterSnapshotsState } from "../../src/app/models/core-filter-snapshot.model";
import type { CoreFilterWidgetState } from "../../src/app/models/core-filter-widget.model";

export const CORE_FILTER_HORIZONTAL_LAYOUT_STATE: CoreFilterLayoutState = {
    layoutMode: "horizontal",
};

export const CORE_FILTER_OPTION_LOADING_STATE: CoreFilterWidgetState = {
    activeFilters: {
        country: ["Canada"],
        industry: "Technology",
    },
};

export const CORE_FILTER_FIXTURE_STATE: CoreFilterWidgetState = {
    activeFilters: {
        country: ["United States", "Germany"],
        date: "2026-12-16",
        industry: "Technology",
        company: ["Apple", "Microsoft"],
        rating: { a: true, b: false, c: true },
    },
};

export const CORE_FILTER_FIXTURE_SNAPSHOTS: CoreFilterSnapshotsState = {
    snapshots: [
        {
            id: "snapshot-europe-tech",
            name: "Europe tech",
            filters: {
                country: ["United States", "Germany"],
                date: "2026-12-16",
                industry: "Technology",
                company: ["Apple", "Microsoft"],
                rating: { a: true, b: false, c: true },
            },
            createdAt: "2026-12-10T09:00:00.000Z",
            updatedAt: "2026-12-10T09:00:00.000Z",
        },
        {
            id: "snapshot-france",
            name: "France retail",
            filters: {
                country: ["France"],
                industry: "Retail",
            },
            createdAt: "2026-12-12T09:00:00.000Z",
            updatedAt: "2026-12-12T09:00:00.000Z",
        },
    ],
    activeSnapshotId: "snapshot-europe-tech",
};

export const CORE_FILTER_DIRTY_FIXTURE_SNAPSHOTS: CoreFilterSnapshotsState = {
    snapshots: [
        {
            id: "snapshot-saved",
            name: "Saved filters",
            filters: {
                country: ["France"],
                rating: { a: false, b: false, c: true },
            },
            createdAt: "2026-12-10T09:00:00.000Z",
            updatedAt: "2026-12-10T09:00:00.000Z",
        },
    ],
    activeSnapshotId: "snapshot-saved",
};
