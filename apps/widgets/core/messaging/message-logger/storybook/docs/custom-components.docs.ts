import type { CustomComponentDoc } from "./types";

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

function buildCustomTable(rows: readonly CustomComponentDoc[]): string {
    const header = "| Component | Path | Purpose |\n| --- | --- | --- |";
    const body = rows
        .map((row) => `| ${row.name} | \`${row.path}\` | ${row.purpose} |`)
        .join("\n");
    return `${header}\n${body}`;
}

export const CUSTOM_COMPONENTS_SECTION = [
    "## Custom components",
    "",
    buildCustomTable(CUSTOM_COMPONENTS),
].join("\n");
