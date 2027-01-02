import type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
} from "@workspace/storybook";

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
        packageName: "@design-system/forms",
        className: "DsAutocomplete",
        selector: "ds-autocomplete",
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
        packageName: "@design-system/forms",
        className: "DsToggle",
        selector: "ds-toggle",
    },
    {
        packageName: "@design-system/layout",
        className: "DsStack",
        selector: "ds-stack",
    },
    {
        packageName: "@design-system/overlays",
        className: "DsDialog",
        selector: "ds-dialog",
    },
    {
        packageName: "@design-system/pickers",
        className: "DsCalendar",
        selector: "ds-calendar",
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
        packageName: "@design-system/tree",
        className: "DsTree",
        selector: "ds-tree",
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
    {
        packageName: "@design-system/data",
        className: "DsPaginator",
        selector: "ds-paginator",
    },
    {
        packageName: "@design-system/ui",
        className: "DsIcon",
        selector: "ds-icon",
    },
    {
        packageName: "@design-system/ui",
        className: "DsMediaQueryService",
        selector: "service",
    },
];

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "GridDemo",
        path: "apps/widgets/core/data-display/grid-demo/src/app/grid-demo.ts",
        purpose:
            "Widget shell with mode toolbar, edit actions, loading and error states, interop adaptation, and grid composition.",
    },
    {
        name: "GridDemoEditableGrid",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-editable-grid/grid-demo-editable-grid.ts",
        purpose:
            "Editable client-side grid presentation with edit bar, banners, pagination, and AG Grid bindings.",
    },
    {
        name: "GridDemoOrderQuickEditDialog",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-order-quick-edit-dialog/grid-demo-order-quick-edit-dialog.ts",
        purpose:
            "Stepper dialog for stateless order quick edits with conditional pricing and review validation.",
    },
    {
        name: "GridDemoOrderConfigureDialog",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-order-configure-dialog/grid-demo-order-configure-dialog.ts",
        purpose:
            "Stepper dialog for order schedule, allocation tree, and approval configuration.",
    },
    {
        name: "GridDemoOrderRoutingDialog",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-order-routing-dialog/grid-demo-order-routing-dialog.ts",
        purpose:
            "Stepper dialog for account, venue, schedule, and preview-driven order routing.",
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
    {
        name: "GridDemoServerGrid",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-server-grid/grid-demo-server-grid.ts",
        purpose:
            "Infinite-row server grid presentation with query error banner and external ds-paginator.",
    },
    {
        name: "GridDemoFinanceGrid",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-finance-grid/grid-demo-finance-grid.ts",
        purpose:
            "Finance positions example with identity cells, sparkline timeline, status bar, and Highcharts chart panel.",
    },
    {
        name: "GridDemoHrGrid",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-hr-grid/grid-demo-hr-grid.ts",
        purpose:
            "HR employee tree example with identity cells, local rich-select editing, and status badges.",
    },
    {
        name: "GridDemoInventoryGrid, GridDemoInventoryDetailGrid",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-inventory-grid",
        purpose:
            "Inventory example with filters, pagination, master detail variants, and action cells.",
    },
    {
        name: "GridDemoPerformanceGrid",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-performance-grid/grid-demo-performance-grid.ts",
        purpose:
            "Performance example with generated datasets, column groups, Enterprise panels, sparklines, and chart panel.",
    },
    {
        name: "GridDemoChartPanel",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-chart-panel/grid-demo-chart-panel.ts",
        purpose:
            "Highcharts panel used as the chart substitute for finance and performance examples.",
    },
    {
        name: "GridDemoContactCell",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-contact-cell/grid-demo-contact-cell.ts",
        purpose: "Widget-local cell renderer for contact links.",
    },
    {
        name: "GridDemoPriceCell",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-price-cell/grid-demo-price-cell.ts",
        purpose: "Widget-local cell renderer for price change values.",
    },
    {
        name: "GridDemoStockCell",
        path: "apps/widgets/core/data-display/grid-demo/src/app/components/grid-demo-stock-cell/grid-demo-stock-cell.ts",
        purpose: "Widget-local cell renderer for stock and variant values.",
    },
    {
        name: "GridDemoFinanceStore, GridDemoHrStore, GridDemoInventoryStore, GridDemoPerformanceStore",
        path: "apps/widgets/core/data-display/grid-demo/src/app/state",
        purpose:
            "Component-provided example stores with CoreDemoService resources, simulated failures, filters, and grid keys.",
    },
    {
        name: "WkIdentityCellRenderer, WkSparklineCellRenderer, WkRatingCellRenderer",
        path: "libs/widget-kit/grid/src/lib/cells/data-cells.ts",
        purpose:
            "Shared identity, token-based SVG sparkline, and rating cell renderers.",
    },
    {
        name: "initializeGridEnterpriseLicense",
        path: "libs/widget-kit/grid/src/lib/dev/grid-license.ts",
        purpose:
            "Safe AG Grid Enterprise licence initialisation from the build-time secret.",
    },
    {
        name: "GridDemoStore",
        path: "apps/widgets/core/data-display/grid-demo/src/app/state/grid-demo.store.ts",
        purpose:
            "Component-provided store for mode, orders resource, edit and server controllers, column specs, and placement state.",
    },
    {
        name: "GridDemoGridSession",
        path: "apps/widgets/core/data-display/grid-demo/src/app/state/grid-demo-grid-session.ts",
        purpose:
            "Component-provided imperative AG Grid session delegating to editable and server sessions.",
    },
    {
        name: "GridDemoEditableSession",
        path: "apps/widgets/core/data-display/grid-demo/src/app/state/grid-demo-editable-session.ts",
        purpose:
            "Editable grid API binding, row transactions, column changes, and state persistence.",
    },
    {
        name: "GridDemoServerSession",
        path: "apps/widgets/core/data-display/grid-demo/src/app/state/grid-demo-server-session.ts",
        purpose:
            "Server grid API binding, state persistence, and density refresh.",
    },
    {
        name: "WkGridLoadingOverlay, WkGridNoRowsOverlay, WkGridNoMatchingRowsOverlay",
        path: "libs/widget-kit/grid/src/lib/cells/grid-overlays.ts",
        purpose:
            "Shared AG Grid overlay components used through the grid overlay selector.",
    },
    {
        name: "WkGridTooltip",
        path: "libs/widget-kit/grid/src/lib/cells/grid-tooltip.ts",
        purpose:
            "Shared AG Grid tooltip component for plain and structured cell tooltips.",
    },
    {
        name: "WkStatusCellRenderer, WkBooleanCellRenderer, WkActionCellRenderer",
        path: "libs/widget-kit/grid/src/lib/cells",
        purpose:
            "Shared AG Grid cell renderers applied by the resolved column rules.",
    },
    {
        name: "GridEditController, GridInfiniteQueryController, GridStateController",
        path: "libs/widget-kit/grid/src/lib",
        purpose:
            "Shared toolkit controllers for pending edits, server paging, and persisted grid state.",
    },
];
