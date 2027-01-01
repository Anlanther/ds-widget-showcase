export const FEATURES: readonly string[] = [
    "Order flow area chart, quote volume column chart, and order mix donut chart modes.",
    "Shared Highcharts theming, credits configuration, and design-system chart palette through WkChart.",
    "Point selection publishes a structured CoreDemo interop message, emits a notify host action, and updates a transient readout.",
    "Data loads through a single resource with forkJoin of orders and quotes, a loading chart overlay, and an error banner with Retry.",
    "Selected chart mode persists per placement and per-mode chart state persists through ChartStateController.",
    "Optional host dialog context scopes chart data and labels the context readout without affecting workspace placements.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
