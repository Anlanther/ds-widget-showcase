export const CORE_DEMO_CONFIG_GRID_ENDPOINT = "/api/core-demo/config-grid";

export const CORE_DEMO_CONFIG_CHART_ENDPOINT = "/api/core-demo/config-chart";

function normalizePathname(value: string): string {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
        return "";
    }
    try {
        const parsed = new URL(trimmed, "http://core-demo.invalid");
        return parsed.pathname.replace(/\/+$/, "");
    } catch {
        return "";
    }
}

function matchesEndpoint(url: string, endpoint: string): boolean {
    return normalizePathname(url) === normalizePathname(endpoint);
}

export function isCoreDemoConfigGridEndpointUrl(url: string): boolean {
    return matchesEndpoint(url, CORE_DEMO_CONFIG_GRID_ENDPOINT);
}

export function isCoreDemoConfigChartEndpointUrl(url: string): boolean {
    return matchesEndpoint(url, CORE_DEMO_CONFIG_CHART_ENDPOINT);
}

export function isCoreDemoConfigEndpointUrl(url: string): boolean {
    return (
        isCoreDemoConfigGridEndpointUrl(url) ||
        isCoreDemoConfigChartEndpointUrl(url)
    );
}
