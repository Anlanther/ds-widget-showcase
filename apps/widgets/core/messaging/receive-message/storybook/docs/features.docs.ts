export const FEATURES: readonly string[] = [
    "Shows the current app channel and lets users choose which catalog message types to subscribe to.",
    "Uses subscribeMany so changing chips replaces subscriptions and unselected types stop arriving.",
    "Displays received messages newest first with type badge, text, timestamp, and sender identity.",
    "Persists selected subscriptions and up to 40 received messages through the generic widget state service.",
    "Clears received messages with an explicit action that saves an empty message list.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
