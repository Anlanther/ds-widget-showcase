export const FEATURES: readonly string[] = [
    "Subscribes to every catalog message type on the current app channel through subscribeAll.",
    "Shows the resolved app channel label and logs entries newest first with type badge, text, timestamp, and sender.",
    "Keeps up to 100 logged messages locally and provides a clear action.",
    "Displays an explicit empty state when no messages have been observed yet.",
    "Does not publish messages, so it never filters self echoes.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
