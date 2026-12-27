import path from "node:path";
import { normalizeRemoteOrigin } from "../../releases/records/host-profile.mjs";

export const WIDGET_DEPLOY_ENVIRONMENTS = [
    "mock",
    "preview",
    "development",
    "production",
];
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
    environment,
    projectId,
    widgetType,
    version,
}) {
    return `${origin}/widgets/${environment}/${projectId}/${widgetType}/${version}/`;
}

export function plannedWidgetRemoteEntry(options) {
    return `${plannedWidgetAssetBaseUrl(options)}remoteEntry.js`;
}

export function resolveWidgetEnvironment({
    environment = MOCK_ENVIRONMENT,
    env = {},
    workspaceRoot = ".",
} = {}) {
    if (!WIDGET_DEPLOY_ENVIRONMENTS.includes(environment)) {
        throw new Error(
            `Unknown widget deployment environment "${environment}". Expected one of: ${WIDGET_DEPLOY_ENVIRONMENTS.join(", ")}.`,
        );
    }
    if (environment === MOCK_ENVIRONMENT) {
        const origin = resolveMockOrigin(env);
        return {
            environment: MOCK_ENVIRONMENT,
            publisher: "mock",
            implemented: true,
            origin,
            outputRootRelative: MOCK_OUTPUT_ROOT,
            mockOutputRoot: path.resolve(workspaceRoot, MOCK_OUTPUT_ROOT),
            plannedAssetBaseUrl: (options) =>
                plannedWidgetAssetBaseUrl({
                    origin,
                    environment: MOCK_ENVIRONMENT,
                    ...options,
                }),
            plannedRemoteEntry: (options) =>
                plannedWidgetRemoteEntry({
                    origin,
                    environment: MOCK_ENVIRONMENT,
                    ...options,
                }),
        };
    }
    return {
        environment,
        publisher: null,
        implemented: false,
        origin: null,
        requiresProjectEnvironmentSupport: true,
        requiresLaunchGates: environment === "production",
        adapterError:
            `Widget deployment environment "${environment}" is not configured. ` +
            `Only the "${MOCK_ENVIRONMENT}" environment is implemented today. ` +
            `Implement the "${environment}" adapter in tools/deploy/widget-environments.mjs and tools/deploy/deploy-widgets.mjs before deploying real widget assets.`,
    };
}
