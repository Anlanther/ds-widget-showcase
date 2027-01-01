export const FEATURES: readonly string[] = [
    "Streaming chat with conversation history, active conversation selection, and welcome starters.",
    "Assistant replies stream through ChatService with reasoning, tool calls, markdown, citations, and error states.",
    "Stop keeps the partial reply and marks it interrupted; regenerate and retry reuse the preceding prompt.",
    "Message feedback toggles between up, down, and unset per message.",
    "Composer supports Enter to send, Shift+Enter newline, auto-grow, attachments, image previews, and stop while streaming.",
    "Source activation opens core-doc-viewer through a host command with safe URL and title validation.",
    "Responsive layout stacks the conversation sidebar above the thread below the 560px container query breakpoint.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
