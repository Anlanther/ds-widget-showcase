export const FEATURES: readonly string[] = [
    "Shows the current app channel label and lets users pick Info, Warning, or Alert message types.",
    "Collects message text and disables Send while the trimmed text is empty.",
    "Publishes createInteropMessage(type, { text }) on the app channel and clears the draft.",
    "Emits a notify host action after sending and records the last sent label and sent count.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
