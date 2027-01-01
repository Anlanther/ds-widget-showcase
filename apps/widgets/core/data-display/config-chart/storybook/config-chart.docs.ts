import type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
} from "@workspace/storybook";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/ui",
        className: "DsBadge",
        selector: "ds-badge",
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
        className: "DsButton",
        selector: "ds-button",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
    },
];

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "ConfigChart",
        path: "apps/widgets/core/data-display/config-chart/src/app/config-chart.ts",
        purpose:
            "Widget shell that subscribes to config endpoint interop messages, renders the config header, error banner, idle and loading states, and the chart.",
    },
    {
        name: "ConfigChartStore",
        path: "apps/widgets/core/data-display/config-chart/src/app/state/config-chart.store.ts",
        purpose:
            "Component-provided store that owns the endpoint signal, config resource, loading and error state, and derived chart options.",
    },
    {
        name: "buildConfigChartOptions",
        path: "apps/widgets/core/data-display/config-chart/src/app/state/config-chart-options.ts",
        purpose:
            "Pure builder mapping a serializable chart config to WkChartOptions.",
    },
    {
        name: "WkChart",
        path: "libs/widget-kit/chart/src/lib/chart/wk-chart.ts",
        purpose:
            "Shared Highcharts component with design-system theme, opt-in module loading, loading overlay, and credits handling.",
    },
];
