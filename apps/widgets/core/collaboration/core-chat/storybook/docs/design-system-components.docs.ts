import type { DesignSystemComponentDoc } from "./types";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/forms",
        className: "DsComposer",
        selector: "ds-composer",
    },
    {
        packageName: "@design-system/forms",
        className: "DsChip",
        selector: "ds-chip",
    },
    {
        packageName: "@design-system/overlays",
        className: "DsDialog",
        selector: "ds-dialog",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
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
