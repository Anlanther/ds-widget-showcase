import type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
} from "@workspace/storybook";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/pipes",
        className: "DsDatePipe",
        selector: "dsDate pipe",
    },
    {
        packageName: "@design-system/ui",
        className: "DsBadge",
        selector: "ds-badge",
    },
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
        packageName: "@design-system/layout",
        className: "DsInline",
        selector: "ds-inline",
    },
];


export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "MessageLogger",
        path: "apps/widgets/core/messaging/message-logger/src/app/message-logger.ts",
        purpose: "Widget shell that subscribes through injectInterop, keeps the local history signal, and renders log entries.",
    },
    {
        name: "LoggedWidgetMessage model",
        path: "apps/widgets/core/messaging/message-logger/src/app/models/message-logger.model.ts",
        purpose: "Entry shape for logged messages including type, text, sender, and sentAt.",
    },
    {
        name: "WidgetContent",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container that supplies the widget body layout.",
    },
];
