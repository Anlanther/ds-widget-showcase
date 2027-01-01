import type { DesignSystemComponentDoc } from "./types";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/pipes",
        className: "DsDatePipe",
        selector: "dsDate pipe",
    },
    {
        packageName: "@design-system/ui",
        className: "DsBadge",
        selector: "ds-badge",
    },
    {
        packageName: "@design-system/ui",
        className: "DsButton",
        selector: "ds-button",
    },
    {
        packageName: "@design-system/ui",
        className: "DsCard",
        selector: "ds-card",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
    },
    {
        packageName: "@design-system/forms",
        className: "DsChipList",
        selector: "ds-chip-list",
    },
    {
        packageName: "@design-system/layout",
        className: "DsInline",
        selector: "ds-inline",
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
