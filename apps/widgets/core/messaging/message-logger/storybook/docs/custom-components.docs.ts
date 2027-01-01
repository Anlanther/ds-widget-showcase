import type { CustomComponentDoc } from "@workspace/storybook";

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
