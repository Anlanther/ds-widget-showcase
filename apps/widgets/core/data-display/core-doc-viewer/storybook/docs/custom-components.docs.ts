import type { CustomComponentDoc } from "./types";

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "CoreDocViewer",
        path: "apps/widgets/core/data-display/core-doc-viewer/src/app/core-doc-viewer.ts",
        purpose: "Widget shell parsing dialog context, sanitizing frame URLs, and rendering the toolbar, iframe, and empty states.",
    },
    {
        name: "parseCoreDocViewerSource",
        path: "apps/widgets/core/data-display/core-doc-viewer/src/app/models/core-doc-viewer.model.ts",
        purpose: "Pure helper validating source URLs, resolving titles, and inferring PDF or website kind.",
    },
    {
        name: "WidgetContent",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container that supplies the widget body layout.",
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
