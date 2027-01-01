import type { CustomComponentDoc } from "./types";

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "CoreFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/core-filter.ts",
        purpose: "Widget shell with add-filter select, clear all, accordion composition, footer summary, broadcast action, and host state binding.",
    },
    {
        name: "CoreFilterStore",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/state/core-filter.store.ts",
        purpose: "Component-provided store exposing computed filter entries, options, labels, broadcast payloads, and mutating intents.",
    },
    {
        name: "CoreCountryFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/country-filter/country-filter.ts",
        purpose: "Multiple country select filter child component.",
    },
    {
        name: "CoreDateFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/date-filter/date-filter.ts",
        purpose: "Single datepicker filter child component storing an ISO date or null.",
    },
    {
        name: "CoreIndustryFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/industry-filter/industry-filter.ts",
        purpose: "Industry autocomplete filter child component.",
    },
    {
        name: "CoreCompanyFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/company-filter/company-filter.ts",
        purpose: "Company autocomplete and removable chip list filter child component.",
    },
    {
        name: "CoreRatingFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/rating-filter/rating-filter.ts",
        purpose: "Rating toggle filter child component for A, B, and C ratings.",
    },
    {
        name: "core-filter-state and core-filter-broadcast helpers",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/state",
        purpose: "Pure helpers normalizing persisted filters, cloning updates, and formatting broadcast payloads.",
    },
    {
        name: "WidgetContent and WidgetContentFooter",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container and footer projection slot used by the widget shell.",
    },
];

function buildCustomTable(rows: readonly CustomComponentDoc[]): string {
    const header = "| Component | Path | Purpose |\n| --- | --- | --- |";
    const body = rows
        .map((row) => `| ${row.name} | \`${row.path}\` | ${row.purpose} |`)
        .join("\n");
    return `${header}\n${body}`;
}

export const CUSTOM_COMPONENTS_SECTION = [
    "## Custom components",
    "",
    buildCustomTable(CUSTOM_COMPONENTS),
].join("\n");
