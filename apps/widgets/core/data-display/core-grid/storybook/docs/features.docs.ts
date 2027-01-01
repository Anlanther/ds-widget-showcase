export const FEATURES: readonly string[] = [
    "Editable client-side AG Grid with shared column rules, inline validation, bulk edits, and themed built-in pagination.",
    "Community server-paged AG Grid using the Infinite Row Model with an external ds-paginator.",
    "Edit mode with Cancel and Send actions, pending change counts, save error reversion, and a Simulate save failure toggle.",
    "Simulate query failure toggles the orders resource and server query failure banners with Retry recovery.",
    "Column definition and column visibility controls backed by persisted grid state per placement.",
    "Action cell broadcasts structured interop messages and row clicks open core-chart in a host-owned dialog.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
