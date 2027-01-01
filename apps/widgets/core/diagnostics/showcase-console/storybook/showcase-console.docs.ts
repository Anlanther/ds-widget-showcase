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
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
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
        className: "DsToggle",
        selector: "ds-toggle",
    },
];


export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "ShowcaseConsole",
        path: "apps/widgets/core/diagnostics/showcase-console/src/app/showcase-console.ts",
        purpose: "Widget shell with disconnected warning, shared status banner, and section composition.",
    },
    {
        name: "ConsoleNavigate",
        path: "apps/widgets/core/diagnostics/showcase-console/src/app/components/console-navigate/console-navigate.ts",
        purpose: "App and workspace selection section that executes app open host commands.",
    },
    {
        name: "ConsoleNavigationLock",
        path: "apps/widgets/core/diagnostics/showcase-console/src/app/components/console-navigation-lock/console-navigation-lock.ts",
        purpose: "Navigation lock toggle section mirroring host navigation state.",
    },
    {
        name: "ConsoleAccess",
        path: "apps/widgets/core/diagnostics/showcase-console/src/app/components/console-access/console-access.ts",
        purpose: "Workspace access form section with loading state, policy lookup, retry, and save action.",
    },
    {
        name: "ConsoleNotifications",
        path: "apps/widgets/core/diagnostics/showcase-console/src/app/components/console-notifications/console-notifications.ts",
        purpose: "Notification draft section that executes notification show host commands.",
    },
    {
        name: "showcase-console.utils",
        path: "apps/widgets/core/diagnostics/showcase-console/src/app/utils/showcase-console.utils.ts",
        purpose: "Command status mapping, workspace policy lookup and labeling, and access policy building.",
    },
    {
        name: "WidgetContent",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container that supplies the widget body layout.",
    },
];
