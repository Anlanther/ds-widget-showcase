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
        className: "DsCard",
        selector: "ds-card",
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
        packageName: "@design-system/ui",
        className: "DsSpinner",
        selector: "ds-spinner",
    },
    {
        packageName: "@design-system/forms",
        className: "DsButtonToggleGroup",
        selector: "ds-button-toggle-group",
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
        className: "DsAutoGrid",
        selector: "ds-auto-grid",
    },
    {
        packageName: "@design-system/layout",
        className: "DsAutoGridItem",
        selector: "ds-auto-grid-item",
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

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "CoreFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/core-filter.ts",
        purpose:
            "Widget shell with content-header projection, stacked or horizontal filter layout switch, empty state, footer summary, broadcast action, and host state binding.",
    },
    {
        name: "CoreFilterHeader",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/filter-header/filter-header.ts",
        purpose:
            "Content header with snapshot controls, add-filter select, clear all, and the stacked or horizontal layout toggle.",
    },
    {
        name: "CoreFilterLayoutVertical",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/filter-layout-vertical/filter-layout-vertical.ts",
        purpose:
            "Stacked accordion layout of active filters with expansion panels and remove actions.",
    },
    {
        name: "CoreFilterLayoutHorizontal",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/filter-layout-horizontal/filter-layout-horizontal.ts",
        purpose:
            "Horizontal wrapping tile layout of active filters with preconfigured per-filter min and max sizes.",
    },
    {
        name: "CoreFilterControl",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/filter-control/filter-control.ts",
        purpose:
            "Shared filter control switch rendering the matching child filter and forwarding store updates.",
    },
    {
        name: "CoreFilterStore",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/state/core-filter.store.ts",
        purpose:
            "Component-provided store exposing computed filter entries, service-backed country and industry option resources, labels, broadcast payloads, and mutating intents.",
    },
    {
        name: "CoreCountryFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/country-filter/country-filter.ts",
        purpose:
            "Multiple country select filter child component with service-backed option loading and retry states.",
    },
    {
        name: "CoreDateFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/date-filter/date-filter.ts",
        purpose:
            "Single datepicker filter child component storing an ISO date or null.",
    },
    {
        name: "CoreIndustryFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/industry-filter/industry-filter.ts",
        purpose:
            "Industry autocomplete filter child component with service-backed option loading and retry states.",
    },
    {
        name: "CoreCompanyFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/company-filter/company-filter.ts",
        purpose:
            "Company autocomplete and removable chip list filter child component.",
    },
    {
        name: "CoreRatingFilter",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/components/rating-filter/rating-filter.ts",
        purpose:
            "Rating toggle filter child component for A, B, and C ratings.",
    },
    {
        name: "WkSavedViews",
        path: "libs/widget-kit/saved-views/src/lib/saved-views/wk-saved-views.ts",
        purpose:
            "Shared saved-view selector, actions, and create, delete, and dirty-switch confirmation dialogs used by the filter header.",
    },
    {
        name: "core-filter-state, core-filter-snapshots, and core-filter-broadcast helpers",
        path: "apps/widgets/core/data-discovery/core-filter/src/app/state",
        purpose:
            "Pure helpers normalizing and cloning filters, managing snapshot updates and equality, and formatting broadcast payloads.",
    },
    {
        name: "WidgetContent, WidgetContentHeader, and WidgetContentFooter",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose:
            "Host frame content container with header and footer projection slots used by the widget shell.",
    },
];
