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
        name: "ConfigGrid",
        path: "apps/widgets/core/data-display/config-grid/src/app/config-grid.ts",
        purpose:
            "Widget shell that subscribes to config endpoint interop messages, renders the config header, error banner, idle and loading states, and the AG Grid element.",
    },
    {
        name: "ConfigGridStore",
        path: "apps/widgets/core/data-display/config-grid/src/app/state/config-grid.store.ts",
        purpose:
            "Component-provided store that owns the endpoint signal, config resource, loading and error state, and derived grid options.",
    },
    {
        name: "resolveConfigGridColumnDefs",
        path: "apps/widgets/core/data-display/config-grid/src/app/state/config-grid-columns.ts",
        purpose:
            "Maps serializable config column definitions to shared GridColumnSpec values and resolves them through resolveGridColumns.",
    },
    {
        name: "resolveGridColumns",
        path: "libs/widget-kit/grid/src/lib/columns/resolve-grid-columns.ts",
        purpose:
            "Shared AG Grid column resolver applying design-system column rules and shared cell renderers.",
    },
];
