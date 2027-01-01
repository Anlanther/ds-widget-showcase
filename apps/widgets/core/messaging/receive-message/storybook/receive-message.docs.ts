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
        packageName: "@design-system/forms",
        className: "DsChipList",
        selector: "ds-chip-list",
    },
    {
        packageName: "@design-system/layout",
        className: "DsInline",
        selector: "ds-inline",
    },
];


export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "ReceiveMessage",
        path: "apps/widgets/core/messaging/receive-message/src/app/receive-message.ts",
        purpose: "Widget shell that syncs interop subscriptions from selected types and renders received messages.",
    },
    {
        name: "ReceiveMessageStore",
        path: "apps/widgets/core/messaging/receive-message/src/app/state/receive-message.store.ts",
        purpose: "Component-provided store using PersistedWidgetState for subscriptions and message history.",
    },
    {
        name: "receive-message-state helpers",
        path: "apps/widgets/core/messaging/receive-message/src/app/state/receive-message-state.ts",
        purpose: "Parses persisted state, drops invalid entries, and assigns monotonic message IDs.",
    },
    {
        name: "WidgetContent",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container that supplies the widget body layout.",
    },
];
