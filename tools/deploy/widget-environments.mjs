import path from "node:path";
import { normalizeRemoteOrigin } from "../releases/host-profile.mjs";
import { readLaunchGates } from "../projects/launch-gates.mjs";
import { runUrl } from "./git.mjs";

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

function compareText(first, second) {
    if (first < second) {
        return -1;
    }
    return first > second ? 1 : 0;
}

export function resolveMockOrigin(env = process.env) {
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
    env = process.env,
    workspaceRoot = process.cwd(),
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

export function productionLaunchGateRequirements(launchGates) {
    const productionOnboarding = launchGates?.productionOnboarding ?? {};
    const requiredGates = Array.isArray(productionOnboarding.requiredGates)
        ? productionOnboarding.requiredGates.filter(
              (gateId) => typeof gateId === "string" && gateId.length > 0,
          )
        : [];
    const approvedProjects = Array.isArray(
        productionOnboarding.approvedProjects,
    )
        ? productionOnboarding.approvedProjects.filter(
              (projectId) =>
                  typeof projectId === "string" && projectId.length > 0,
          )
        : [];
    const passedGates = new Set(
        (Array.isArray(launchGates?.pilotEvidence)
            ? launchGates.pilotEvidence
            : []
        )
            .filter(
                (evidence) =>
                    evidence &&
                    evidence.status === "passed" &&
                    typeof evidence.gate === "string",
            )
            .map((evidence) => evidence.gate),
    );
    return {
        requiredGates,
        approvedProjects,
        passedGates: [...passedGates].sort(compareText),
    };
}

export function validateWidgetProjectsForEnvironment({
    environment,
    projects,
    registry,
    launchGates,
}) {
    if (!WIDGET_DEPLOY_ENVIRONMENTS.includes(environment)) {
        return [
            `Unknown widget deployment environment "${environment}". Expected one of: ${WIDGET_DEPLOY_ENVIRONMENTS.join(", ")}.`,
        ];
    }
    const projectIds = [
        ...new Set(
            projects.map((project) =>
                typeof project === "string" ? project : project.projectId,
            ),
        ),
    ].sort(compareText);
    if (environment === MOCK_ENVIRONMENT) {
        return [];
    }
    const errors = [];
    for (const projectId of projectIds) {
        const record = registry?.get?.(projectId);
        if (!record) {
            errors.push(
                `Project "${projectId}" is not registered in configuration/projects.`,
            );
            continue;
        }
        const supported = Array.isArray(record.supportedEnvironments)
            ? record.supportedEnvironments
            : [];
        if (!supported.includes(environment)) {
            errors.push(
                `Project "${projectId}" does not support environment "${environment}" (supportedEnvironments: ${supported.join(", ") || "none"}).`,
            );
        }
        if (environment === "production") {
            const approvers = record.releaseApprovers?.production;
            if (!Array.isArray(approvers) || approvers.length === 0) {
                errors.push(
                    `Project "${projectId}" requires releaseApprovers.production entries in configuration/projects/${projectId}.json before production deployment.`,
                );
            }
        }
    }
    if (environment === "production") {
        if (!launchGates || typeof launchGates !== "object") {
            errors.push(
                "configuration/launch-gates.json is required for production deployment checks.",
            );
            return errors;
        }
        const { requiredGates, approvedProjects, passedGates } =
            productionLaunchGateRequirements(launchGates);
        if (requiredGates.length === 0) {
            errors.push(
                "configuration/launch-gates.json productionOnboarding.requiredGates must list required launch gates.",
            );
        }
        const approvedSet = new Set(approvedProjects);
        const passedSet = new Set(passedGates);
        for (const projectId of projectIds) {
            if (!approvedSet.has(projectId)) {
                errors.push(
                    `Project "${projectId}" is not listed in configuration/launch-gates.json productionOnboarding.approvedProjects.`,
                );
            }
        }
        for (const gateId of requiredGates) {
            if (!passedSet.has(gateId)) {
                errors.push(
                    `Required launch gate "${gateId}" has no passed pilotEvidence entry in configuration/launch-gates.json.`,
                );
            }
        }
    }
    return errors;
}

export function assertWidgetEnvironmentReady({
    environment,
    projects,
    registry,
    launchGates,
    env = process.env,
    workspaceRoot,
}) {
    const profile = resolveWidgetEnvironment({ environment, env, workspaceRoot });
    const validationErrors = validateWidgetProjectsForEnvironment({
        environment,
        projects,
        registry,
        launchGates,
    });
    const sections = [];
    if (!profile.implemented) {
        sections.push(profile.adapterError);
    }
    if (validationErrors.length > 0) {
        sections.push(
            `Widget deployment validation for environment "${environment}" failed:\n- ${validationErrors.join("\n- ")}`,
        );
    }
    if (sections.length > 0) {
        throw new Error(sections.join("\n"));
    }
    return profile;
}

export function loadWidgetDeploymentLaunchGates(workspaceRoot, registry) {
    const { launchGates, errors } = readLaunchGates(workspaceRoot, {
        registry,
    });
    if (errors.length > 0) {
        throw new Error(
            `Launch gates configuration is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return launchGates;
}

export function deploymentRunMetadata(env = process.env) {
    return {
        repository: env["GITHUB_REPOSITORY"] ?? null,
        workflow: env["GITHUB_WORKFLOW"] ?? null,
        runId: env["GITHUB_RUN_ID"] ?? null,
        runNumber: env["GITHUB_RUN_NUMBER"] ?? null,
        runAttempt: env["GITHUB_RUN_ATTEMPT"] ?? null,
        actor: env["GITHUB_ACTOR"] ?? null,
        ref: env["GITHUB_REF"] ?? null,
        sha: env["GITHUB_SHA"] ?? null,
        runUrl: runUrl(env) ?? null,
    };
}
