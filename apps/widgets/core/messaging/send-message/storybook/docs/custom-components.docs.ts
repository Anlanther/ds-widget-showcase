import type { CustomComponentDoc } from "@workspace/storybook";

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "SendMessage",
        path: "apps/widgets/core/messaging/send-message/src/app/send-message.ts",
        purpose: "Widget shell with message type select, draft input, send handling, channel label, and host action adaptation.",
    },
    {
        name: "WidgetContent and WidgetContentFooter",
        path: "libs/widget-frame/src/lib/widget-frame/widget-content.ts",
        purpose: "Host frame content container and footer projection slot holding the note and Send action.",
    },
];
