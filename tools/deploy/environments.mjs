import { repositoryInfo } from "./repository/git.mjs";

export const DEPLOY_ENVIRONMENTS = ["github-pages", "production"];
export const DEPLOY_TARGETS = ["showcase", "storybook"];

export const PRODUCTION_PLACEHOLDERS = {
    showcaseUrl: "https://showcase.example.com/",
    storybookUrl: "https://storybook.example.com/",
    remoteManifestUrl:
        "https://widgets.example.com/module-federation.manifest.json",
    apiBaseUrl: "https://api.example.com",
};

function envValue(env, name, fallback) {
    const value = env[name];
    return typeof value === "string" && value.trim().length > 0
        ? value.trim()
        : fallback;
}

function normalizeBasePath(value, label) {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${label} must be a non-empty path.`);
    }
    const trimmed = value.trim();
    const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

function parseHttpsUrl(value, label) {
    let url;
    try {
        url = new URL(value);
    } catch {
        throw new Error(`${label} must be a valid URL: "${value}".`);
    }
    if (url.protocol !== "https:") {
        throw new Error(`${label} must use HTTPS: "${value}".`);
    }
    const hostname = url.hostname.toLowerCase();
    if (
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname === "::1" ||
        hostname.endsWith(".localhost")
    ) {
        throw new Error(`${label} must not point at localhost: "${value}".`);
    }
    return url;
}

function basePathFromUrl(url) {
    const pathname = url.pathname.endsWith("/")
        ? url.pathname
        : `${url.pathname}/`;
    return pathname === "//" ? "/" : pathname;
}

function parseAuthMode(value, label) {
    if (value === "cookie" || value === "bearer") {
        return value;
    }
    throw new Error(
        `${label} must be "cookie" or "bearer", received "${value}".`,
    );
}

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

function productionEndpoint(env, target) {
    const urlName =
        target === "showcase"
            ? "PRODUCTION_SHOWCASE_URL"
            : "PRODUCTION_STORYBOOK_URL";
    const fallback =
        target === "showcase"
            ? PRODUCTION_PLACEHOLDERS.showcaseUrl
            : PRODUCTION_PLACEHOLDERS.storybookUrl;
    return parseHttpsUrl(envValue(env, urlName, fallback), urlName);
}

function resolveProduction({ target, env }) {
    const endpointUrl = productionEndpoint(env, target);
    const basePathName =
        target === "showcase"
            ? "PRODUCTION_SHOWCASE_BASE_PATH"
            : "PRODUCTION_STORYBOOK_BASE_PATH";
    const rawBasePath = envValue(env, basePathName, undefined);
    const basePath = rawBasePath
        ? normalizeBasePath(rawBasePath, basePathName)
        : basePathFromUrl(endpointUrl);
    const endpoint = `${endpointUrl.origin}${basePath}`;

    const otherTarget = target === "showcase" ? "storybook" : "showcase";
    const otherEndpoint = productionEndpoint(env, otherTarget);
    const otherBasePath = basePathFromUrl(otherEndpoint);
    if (`${otherEndpoint.origin}${otherBasePath}` === endpoint) {
        throw new Error(
            "Production Showcase and Storybook endpoints must be distinct.",
        );
    }

    const remoteManifestUrl = envValue(
        env,
        "PRODUCTION_SHOWCASE_REMOTE_MANIFEST_URL",
        PRODUCTION_PLACEHOLDERS.remoteManifestUrl,
    );
    parseHttpsUrl(remoteManifestUrl, "PRODUCTION_SHOWCASE_REMOTE_MANIFEST_URL");
    const rawApiBaseUrl = envValue(
        env,
        "PRODUCTION_SHOWCASE_API_BASE_URL",
        PRODUCTION_PLACEHOLDERS.apiBaseUrl,
    );
    const apiBaseUrl = rawApiBaseUrl === "same-origin" ? "" : rawApiBaseUrl;
    if (apiBaseUrl) {
        parseHttpsUrl(apiBaseUrl, "PRODUCTION_SHOWCASE_API_BASE_URL");
    }
    const apiAuthMode = parseAuthMode(
        envValue(env, "PRODUCTION_SHOWCASE_API_AUTH_MODE", "cookie"),
        "PRODUCTION_SHOWCASE_API_AUTH_MODE",
    );
    const useHashRouting =
        envValue(env, "PRODUCTION_SHOWCASE_USE_HASH_ROUTING", "true") !==
        "false";

    return {
        environment: "production",
        target,
        endpoint,
        basePath,
        tagPrefix: `deploy/production/${target}/`,
        publisher: "production",
        runtimeConfig: {
            remoteManifestUrl,
            catalogueUrl: envValue(
                env,
                "PRODUCTION_SHOWCASE_CATALOGUE_URL",
                "",
            ),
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
    return environment === "github-pages"
        ? resolveGithubPages({ target, env })
        : resolveProduction({ target, env });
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
