export const FEATURES: readonly string[] = [
    "Renders an endpoint-provided CoreDemoChartConfig as a chart through WkChart.",
    "Subscribes to core.config-endpoint.v1 ConfigEndpoint interop messages and loads the chart endpoint through CoreDemoService.getChartConfig(url).",
    "Maps chart type, categories, axes, legend, data labels, tooltip, and series to WkChartOptions while the shared theme owns palette, typography, credits, and responsiveness.",
    "Keys the chart by config id so reloading a different chart type recreates WkChart.",
    "Shows idle, loading, error with Retry, and Reload config states with clean console diagnostics.",
    "Keeps transient placement state only and does not persist chart state.",
];
