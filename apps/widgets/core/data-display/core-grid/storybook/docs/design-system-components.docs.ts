import type { DesignSystemComponentDoc } from "@workspace/storybook";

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
