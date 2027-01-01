import type { CustomComponentDoc } from "./types";

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "CoreChart",
        path: "apps/widgets/core/data-display/core-chart/src/app/core-chart.ts",
        purpose: "Widget shell with mode toolbar, error banner, selected-point and dialog context readouts, and interop adaptation.",
    },
    {
        name: "CoreChartView",
        path: "apps/widgets/core/data-display/core-chart/src/app/components/core-chart-view/core-chart-view.ts",
        purpose: "Chart view that renders WkChart and owns the per-mode ChartStateController.",
    },
    {
        name: "CoreChartStore",
        path: "apps/widgets/core/data-display/core-chart/src/app/state/core-chart.store.ts",
        purpose: "Component-provided store for the data resource, loading and error signals, and persisted mode.",
    },
    {
        name: "buildCoreChartOptions",
        path: "apps/widgets/core/data-display/core-chart/src/app/state/core-chart-options.ts",
        purpose: "Pure helper mapping mode, data, and dialog context to WkChartOptions.",
    },
    {
        name: "WkChart",
        path: "libs/widget-kit/chart/src/lib/chart/wk-chart.ts",
        purpose: "Shared Highcharts component with design-system theme, loading overlay, and credits handling.",
    },
    {
        name: "ChartStateController",
        path: "libs/widget-kit/chart/src/lib/state/chart-state.controller.ts",
        purpose: "Shared controller restoring and persisting chart view state through WidgetStateService.",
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
