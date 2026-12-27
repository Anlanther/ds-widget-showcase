import path from "node:path";
import { readLaunchGates } from "../projects/launch/launch-gates.mjs";
import { deploymentRunMetadata as buildRunMetadata } from "./environments/deployment-run-metadata.mjs";
import {
    MOCK_ENVIRONMENT as MOCK_DEPLOY_ENVIRONMENT,
    resolveMockOrigin as resolveMockOriginForEnv,
    resolveWidgetEnvironment as resolveWidgetEnvironmentProfile,
} from "./environments/widget-environment-profiles.mjs";
import { validateWidgetProjectsForEnvironment as validateProjects } from "./environments/widget-environment-validation.mjs";

export {
    DEFAULT_MOCK_ORIGIN,
    MOCK_ENVIRONMENT,
    MOCK_ORIGIN_ENV,
    MOCK_OUTPUT_ROOT,
    WIDGET_DEPLOY_ENVIRONMENTS,
    plannedWidgetAssetBaseUrl,
    plannedWidgetRemoteEntry,
} from "./environments/widget-environment-profiles.mjs";
export {
    productionLaunchGateRequirements,
    validateWidgetProjectsForEnvironment,
} from "./environments/widget-environment-validation.mjs";

export function resolveMockOrigin(env = process.env) {
    return resolveMockOriginForEnv(env);
}

export function resolveWidgetEnvironment({
    environment = MOCK_DEPLOY_ENVIRONMENT,
    env = process.env,
    workspaceRoot = process.cwd(),
} = {}) {
    return resolveWidgetEnvironmentProfile({ environment, env, workspaceRoot });
}

export function deploymentRunMetadata(env = process.env) {
    return buildRunMetadata(env);
}

export function assertWidgetEnvironmentReady({
    environment,
    projects,
    registry,
    launchGates,
    env = process.env,
    workspaceRoot,
}) {
    const profile = resolveWidgetEnvironment({
        environment,
        env,
        workspaceRoot,
    });
    const validationErrors = validateProjects({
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
