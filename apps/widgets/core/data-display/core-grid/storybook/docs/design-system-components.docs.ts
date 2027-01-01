import type { DesignSystemComponentDoc } from "./types";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/ui",
        className: "DsButton",
        selector: "ds-button",
    },
    {
        packageName: "@design-system/ui",
        className: "DsBanner",
        selector: "ds-banner",
    },
    {
        packageName: "@design-system/ui",
        className: "DsBannerAction",
        selector: "[dsBannerAction]",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
    },
    {
        packageName: "@design-system/ui",
        className: "DsDesignSystemService",
        selector: "service",
    },
    {
        packageName: "@design-system/forms",
        className: "DsButtonToggleGroup",
        selector: "ds-button-toggle-group",
    },
    {
        packageName: "@design-system/forms",
        className: "DsCheckbox",
        selector: "ds-checkbox",
    },
    {
        packageName: "@design-system/forms",
        className: "DsInput",
        selector: "ds-input",
    },
    {
        packageName: "@design-system/forms",
        className: "DsSelect",
        selector: "ds-select",
    },
    {
        packageName: "@design-system/data",
        className: "DsPaginator",
        selector: "ds-paginator",
    },
];

function buildComponentTable(rows: readonly DesignSystemComponentDoc[]): string {
    const header = "| Package | Class | Selector |\n| --- | --- | --- |";
    const body = rows
        .map(
            (row) =>
                `| \`${row.packageName}\` | \`${row.className}\` | \`${row.selector}\` |`,
        )
        .join("\n");
    return `${header}\n${body}`;
}

export const DESIGN_SYSTEM_COMPONENTS_SECTION = [
    "## Design system components",
    "",
    buildComponentTable(DESIGN_SYSTEM_COMPONENTS),
].join("\n");
