import type { DesignSystemComponentDoc } from "./types";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/ui",
        className: "DsButton",
        selector: "ds-button",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
    },
    {
        packageName: "@design-system/ui",
        className: "DsIconButton",
        selector: "ds-icon-button",
    },
    {
        packageName: "@design-system/forms",
        className: "DsSelect",
        selector: "ds-select",
    },
    {
        packageName: "@design-system/forms",
        className: "DsAutocomplete",
        selector: "ds-autocomplete",
    },
    {
        packageName: "@design-system/forms",
        className: "DsChip",
        selector: "ds-chip",
    },
    {
        packageName: "@design-system/forms",
        className: "DsToggle",
        selector: "ds-toggle",
    },
    {
        packageName: "@design-system/disclosure",
        className: "DsAccordion",
        selector: "ds-accordion",
    },
    {
        packageName: "@design-system/disclosure",
        className: "DsExpansionPanel",
        selector: "ds-expansion-panel",
    },
    {
        packageName: "@design-system/disclosure",
        className: "DsExpansionPanelAction",
        selector: "[dsExpansionPanelAction]",
    },
    {
        packageName: "@design-system/layout",
        className: "DsInline",
        selector: "ds-inline",
    },
    {
        packageName: "@design-system/layout",
        className: "DsStack",
        selector: "ds-stack",
    },
    {
        packageName: "@design-system/pickers",
        className: "DsDatepicker",
        selector: "ds-datepicker",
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
