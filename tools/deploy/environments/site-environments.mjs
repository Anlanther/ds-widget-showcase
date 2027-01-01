import { repositoryInfo } from "../repository/git.mjs";
import {
    envValue,
    normalizeBasePath,
    parseAuthMode,
} from "./environment-values.mjs";

export const DEPLOY_ENVIRONMENTS = ["github-pages"];
export const DEPLOY_TARGETS = ["showcase", "storybook"];

function resolveGithubPages({ target, env }) {
    const { owner, name: repositoryName } = repositoryInfo(env);
    const publicOrigin =
        envValue(env, "PAGES_PUBLIC_ORIGIN", undefined) ??
        `https://${owner.toLowerCase()}.github.io`;
    const basePath = normalizeBasePath(
        `/${repositoryName}/${target}/`,
        "GitHub Pages base path",
    );
    const endpoint = `${publicOrigin.replace(/\/+$/, "")}${basePath}`;
    const remoteManifestUrl = envValue(
        env,
        "SHOWCASE_REMOTE_MANIFEST_URL",
        "http://localhost:4300/module-federation.manifest.json",
    );
    const rawApiBaseUrl = envValue(
        env,
        "SHOWCASE_API_BASE_URL",
        "http://localhost:4400",
    );
    const apiBaseUrl = rawApiBaseUrl === "same-origin" ? "" : rawApiBaseUrl;
    const apiAuthMode = parseAuthMode(
        envValue(env, "SHOWCASE_API_AUTH_MODE", "bearer"),
        "SHOWCASE_API_AUTH_MODE",
    );
    const useHashRouting =
        envValue(env, "SHOWCASE_USE_HASH_ROUTING", "true") !== "false";
    return {
        environment: "github-pages",
        target,
        endpoint,
        basePath,
        tagPrefix: `deploy/github-pages/${target}/`,
        publisher: "github-pages",
        runtimeConfig: {
            remoteManifestUrl,
            catalogueUrl: envValue(env, "SHOWCASE_CATALOGUE_URL", ""),
            allowedRemoteOrigins: [],
            apiBaseUrl,
            apiAuthMode,
            useHashRouting,
        },
    };
}

export function resolveEnvironment({
    environment = "github-pages",
    target,
    env = process.env,
}) {
    if (!DEPLOY_ENVIRONMENTS.includes(environment)) {
        throw new Error(
            `Unknown deployment environment "${environment}". Expected one of: ${DEPLOY_ENVIRONMENTS.join(", ")}.`,
        );
    }
    if (!DEPLOY_TARGETS.includes(target)) {
        throw new Error(
            `Unknown deployment target "${target}". Expected one of: ${DEPLOY_TARGETS.join(", ")}.`,
        );
    }
    return resolveGithubPages({ target, env });
}

export function deploymentEnvironmentVariables(config) {
    return {
        DEPLOY_ENVIRONMENT: config.environment,
        DEPLOY_TARGET: config.target,
        DEPLOY_ENDPOINT: config.endpoint,
        DEPLOY_BASE_PATH: config.basePath,
        DEPLOY_TAG_PREFIX: config.tagPrefix,
        DEPLOY_SHOWCASE_REMOTE_MANIFEST_URL:
            config.runtimeConfig.remoteManifestUrl,
        DEPLOY_SHOWCASE_API_BASE_URL: config.runtimeConfig.apiBaseUrl,
        DEPLOY_SHOWCASE_API_AUTH_MODE: config.runtimeConfig.apiAuthMode,
        DEPLOY_SHOWCASE_USE_HASH_ROUTING: String(
            config.runtimeConfig.useHashRouting,
        ),
    };
}
