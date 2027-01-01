import { normalizeRemoteOrigin } from "../../shared/url/origin.mjs";

export const MOCK_ENVIRONMENT = "mock";
export const MOCK_ORIGIN_ENV = "WIDGETS_MOCK_ORIGIN";
export const DEFAULT_MOCK_ORIGIN = "https://widgets.mock.invalid";
export const MOCK_OUTPUT_ROOT = "dist/widgets-deploy/mock";

export function resolveMockOrigin(env = {}) {
    const configured = env[MOCK_ORIGIN_ENV];
    const raw =
        typeof configured === "string" && configured.trim().length > 0
            ? configured.trim()
            : DEFAULT_MOCK_ORIGIN;
    const origin = normalizeRemoteOrigin(raw);
    if (!origin) {
        throw new Error(
            `${MOCK_ORIGIN_ENV} must be an origin such as ${DEFAULT_MOCK_ORIGIN}, received "${raw}".`,
        );
    }
    return origin;
}

export function plannedWidgetAssetBaseUrl({
    origin,
    environment = MOCK_ENVIRONMENT,
    projectId,
    widgetType,
    version,
}) {
    return `${origin}/widgets/${environment}/${projectId}/${widgetType}/${version}/`;
}

export function plannedWidgetRemoteEntry(options) {
    return `${plannedWidgetAssetBaseUrl(options)}remoteEntry.js`;
}
