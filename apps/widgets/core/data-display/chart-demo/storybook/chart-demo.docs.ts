import type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
} from "@workspace/storybook";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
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
        className: "DsButton",
        selector: "ds-button",
    },
];


export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "ChartDemo",
        path: "apps/widgets/core/data-display/chart-demo/src/app/chart-demo.ts",
        purpose: "Widget shell with mode toolbar, error banner, selected-point and dialog context readouts, and interop adaptation.",
    },
    {
        name: "ChartDemoView",
        path: "apps/widgets/core/data-display/chart-demo/src/app/components/chart-demo-view/chart-demo-view.ts",
        purpose: "Chart view that renders WkChart and owns the per-mode ChartStateController.",
    },
    {
        name: "ChartDemoStore",
        path: "apps/widgets/core/data-display/chart-demo/src/app/state/chart-demo.store.ts",
        purpose: "Component-provided store for the data resource, loading and error signals, and persisted mode.",
    },
    {
        name: "buildChartDemoOptions",
        path: "apps/widgets/core/data-display/chart-demo/src/app/state/chart-demo-options.ts",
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
