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
    {
        packageName: "@design-system/forms",
        className: "DsSelect",
        selector: "ds-select",
    },
    {
        packageName: "@design-system/forms",
        className: "DsInput",
        selector: "ds-input",
    },
    {
        packageName: "@design-system/forms",
        className: "DsCheckbox",
        selector: "ds-checkbox",
    },
    {
        packageName: "@design-system/forms",
        className: "DsRadioGroup",
        selector: "ds-radio-group",
    },
    {
        packageName: "@design-system/forms",
        className: "DsSlider",
        selector: "ds-slider",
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
    {
        packageName: "@design-system/pickers",
        className: "DsTimepicker",
        selector: "ds-timepicker",
    },
    {
        packageName: "@design-system/ui",
        className: "DsDefinitionList",
        selector: "ds-definition-list",
    },
    {
        packageName: "@design-system/ui",
        className: "DsDefinitionItem",
        selector: "[dsDefinitionItem]",
    },
    {
        packageName: "@design-system/ui",
        className: "DsSpinner",
        selector: "ds-spinner",
    },
];

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "ChartDemo",
        path: "apps/widgets/core/data-display/chart-demo/src/app/chart-demo.ts",
        purpose:
            "Widget shell with chart type selector, error banner, selected-point and dialog context readouts, and interop adaptation.",
    },
    {
        name: "ChartDemoView",
        path: "apps/widgets/core/data-display/chart-demo/src/app/components/chart-demo-view/chart-demo-view.ts",
        purpose:
            "Chart view that renders WkChart with mode modules and owns the per-mode ChartStateController.",
    },
    {
        name: "ChartDemoStore",
        path: "apps/widgets/core/data-display/chart-demo/src/app/state/chart-demo.store.ts",
        purpose:
            "Component-provided store for the data resource, loading and error signals, and persisted mode.",
    },
    {
        name: "buildChartDemoOptions",
        path: "apps/widgets/core/data-display/chart-demo/src/app/state/chart-demo-options.ts",
        purpose:
            "Pure dispatcher mapping mode, data, and dialog context to WkChartOptions through chart-family builders.",
    },
    {
        name: "WkChart",
        path: "libs/widget-kit/chart/src/lib/chart/wk-chart.ts",
        purpose:
            "Shared Highcharts component with design-system theme, opt-in module loading, loading overlay, and credits handling.",
    },
    {
        name: "ChartStateController",
        path: "libs/widget-kit/chart/src/lib/state/chart-state.controller.ts",
        purpose:
            "Shared controller restoring and persisting chart view state through WidgetStateService.",
    },
    {
        name: "ChartDemoScheduleReportDialog",
        path: "apps/widgets/core/data-display/chart-demo/src/app/components/chart-demo-schedule-report-dialog/chart-demo-schedule-report-dialog.ts",
        purpose:
            "Stepper dialog that configures and schedules a chart report through CoreDemoService.",
    },
    {
        name: "WkStepperDialog",
        path: "libs/widget-kit/wizard/src/lib/stepper-dialog/wk-stepper-dialog.ts",
        purpose:
            "Shared stepper dialog shell with validation-gated navigation and footer actions.",
    },
    {
        name: "WkStepperFlow",
        path: "libs/widget-kit/wizard/src/lib/stepper-flow/wk-stepper-flow.ts",
        purpose:
            "Shared signal-based stepper navigation and validation controller.",
    },
];
