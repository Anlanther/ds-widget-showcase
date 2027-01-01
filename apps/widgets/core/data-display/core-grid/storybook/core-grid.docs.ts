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
        packageName: "@design-system/data",
        className: "DsPaginator",
        selector: "ds-paginator",
    },
];


export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "CoreGrid",
        path: "apps/widgets/core/data-display/core-grid/src/app/core-grid.ts",
        purpose: "Widget shell with mode toolbar, edit actions, loading and error states, interop adaptation, and grid composition.",
    },
    {
        name: "CoreGridEditableGrid",
        path: "apps/widgets/core/data-display/core-grid/src/app/components/core-grid-editable-grid/core-grid-editable-grid.ts",
        purpose: "Editable client-side grid presentation with edit bar, banners, pagination, and AG Grid bindings.",
    },
    {
        name: "CoreGridServerGrid",
        path: "apps/widgets/core/data-display/core-grid/src/app/components/core-grid-server-grid/core-grid-server-grid.ts",
        purpose: "Infinite-row server grid presentation with query error banner and external ds-paginator.",
    },
    {
        name: "CoreGridStore",
        path: "apps/widgets/core/data-display/core-grid/src/app/state/core-grid.store.ts",
        purpose: "Component-provided store for mode, orders resource, edit and server controllers, column specs, and placement state.",
    },
    {
        name: "CoreGridGridSession",
        path: "apps/widgets/core/data-display/core-grid/src/app/state/core-grid-grid-session.ts",
        purpose: "Component-provided imperative AG Grid session delegating to editable and server sessions.",
    },
    {
        name: "CoreGridEditableSession",
        path: "apps/widgets/core/data-display/core-grid/src/app/state/core-grid-editable-session.ts",
        purpose: "Editable grid API binding, row transactions, column changes, and state persistence.",
    },
    {
        name: "CoreGridServerSession",
        path: "apps/widgets/core/data-display/core-grid/src/app/state/core-grid-server-session.ts",
        purpose: "Server grid API binding, state persistence, and density refresh.",
    },
    {
        name: "WkGridLoadingOverlay, WkGridNoRowsOverlay, WkGridNoMatchingRowsOverlay",
        path: "libs/widget-kit/grid/src/lib/cells/grid-overlays.ts",
        purpose: "Shared AG Grid overlay components used through the grid overlay selector.",
    },
    {
        name: "WkGridTooltip",
        path: "libs/widget-kit/grid/src/lib/cells/grid-tooltip.ts",
        purpose: "Shared AG Grid tooltip component for plain and structured cell tooltips.",
    },
    {
        name: "WkStatusCellRenderer, WkBooleanCellRenderer, WkActionCellRenderer",
        path: "libs/widget-kit/grid/src/lib/cells",
        purpose: "Shared AG Grid cell renderers applied by the resolved column rules.",
    },
    {
        name: "GridEditController, GridInfiniteQueryController, GridStateController",
        path: "libs/widget-kit/grid/src/lib",
        purpose: "Shared toolkit controllers for pending edits, server paging, and persisted grid state.",
    },
];
