export type ApiAuthMode = "cookie" | "bearer";

export interface RuntimeConfig {
    readonly remoteManifestUrl: string;
    readonly catalogueUrl: string;
    readonly allowedRemoteOrigins: readonly string[];
    readonly apiBaseUrl: string;
    readonly apiAuthMode: ApiAuthMode;
    readonly useHashRouting: boolean;
}

const DEFAULT_CONFIG: RuntimeConfig = {
    remoteManifestUrl: "module-federation.manifest.json",
    catalogueUrl: "",
    allowedRemoteOrigins: [],
    apiBaseUrl: "",
    apiAuthMode: "cookie",
    useHashRouting: false,
};

let activeConfig: RuntimeConfig = DEFAULT_CONFIG;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseConfig(value: unknown): RuntimeConfig {
    if (!isRecord(value)) {
        return DEFAULT_CONFIG;
    }
    const remoteManifestUrl = value["remoteManifestUrl"];
    const catalogueUrl = value["catalogueUrl"];
    const allowedRemoteOrigins = value["allowedRemoteOrigins"];
    const apiBaseUrl = value["apiBaseUrl"];
    const apiAuthMode = value["apiAuthMode"];
    const useHashRouting = value["useHashRouting"];
    return {
        remoteManifestUrl:
            typeof remoteManifestUrl === "string" &&
            remoteManifestUrl.trim().length > 0
                ? remoteManifestUrl.trim()
                : DEFAULT_CONFIG.remoteManifestUrl,
        catalogueUrl:
            typeof catalogueUrl === "string" ? catalogueUrl.trim() : "",
        allowedRemoteOrigins: Array.isArray(allowedRemoteOrigins)
            ? allowedRemoteOrigins
                  .filter(
                      (origin): origin is string =>
                          typeof origin === "string" &&
                          origin.trim().length > 0,
                  )
                  .map((origin) => origin.trim())
            : [],
        apiBaseUrl: typeof apiBaseUrl === "string" ? apiBaseUrl.trim() : "",
        apiAuthMode: apiAuthMode === "bearer" ? "bearer" : "cookie",
        useHashRouting: useHashRouting === true,
    };
}

export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
    const configUrl = new URL("runtime-config.json", document.baseURI);
    try {
        const response = await fetch(configUrl, { cache: "no-store" });
        if (!response.ok) {
            throw new Error(
                `Could not load the runtime configuration (${response.status}).`,
            );
        }
        activeConfig = parseConfig(await response.json());
    } catch (error: unknown) {
        console.warn("Using default Showcase runtime configuration.", error);
        activeConfig = DEFAULT_CONFIG;
    }
    return activeConfig;
}

export function getRuntimeConfig(): RuntimeConfig {
    return activeConfig;
}

export function resolveApiUrl(path: string): string {
    const baseUrl = activeConfig.apiBaseUrl.replace(/\/+$/, "");
    return baseUrl ? `${baseUrl}${path}` : path;
}

export function resolveAllowedRemoteOrigins(): readonly string[] {
    if (activeConfig.allowedRemoteOrigins.length > 0) {
        return activeConfig.allowedRemoteOrigins;
    }
    try {
        return [
            new URL(activeConfig.remoteManifestUrl, document.baseURI).origin,
        ];
    } catch {
        return [];
    }
}

export function isAllowedRemoteUrl(value: string): boolean {
    try {
        const origin = new URL(value, document.baseURI).origin;
        return resolveAllowedRemoteOrigins().includes(origin);
    } catch {
        return false;
    }
}
