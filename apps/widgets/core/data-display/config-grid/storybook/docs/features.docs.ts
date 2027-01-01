export const FEATURES: readonly string[] = [
    "Renders an endpoint-provided CoreDemoGridConfig as an AG Grid through the shared @widget-kit/grid column rules and overlay components.",
    "Subscribes to core.config-endpoint.v1 ConfigEndpoint interop messages and loads the grid endpoint through CoreDemoService.getGridConfig(url).",
    "Maps serializable column definitions, row data, and grid options to AG Grid column definitions, data, and feature inputs.",
    "Supports text, number, currency, percent, date, datetime, boolean, and status column kinds, filters, editors, validators, pinned rows, pagination, and quick filter.",
    "Shows idle, loading, error with Retry, and Reload config states with clean console diagnostics.",
    "Keeps transient placement state only and does not persist config or grid state.",
];
