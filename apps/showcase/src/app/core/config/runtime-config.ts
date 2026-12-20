export type ApiAuthMode = "cookie" | "bearer";

export interface RuntimeConfig {
    readonly remoteManifestUrl: string;
    readonly apiBaseUrl: string;
    readonly apiAuthMode: ApiAuthMode;
    readonly useHashRouting: boolean;
}

const DEFAULT_CONFIG: RuntimeConfig = {
    remoteManifestUrl: "module-federation.manifest.json",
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
    const apiBaseUrl = value["apiBaseUrl"];
    const apiAuthMode = value["apiAuthMode"];
    const useHashRouting = value["useHashRouting"];
    return {
        remoteManifestUrl:
            typeof remoteManifestUrl === "string" &&
            remoteManifestUrl.trim().length > 0
                ? remoteManifestUrl.trim()
                : DEFAULT_CONFIG.remoteManifestUrl,
        apiBaseUrl:
            typeof apiBaseUrl === "string" ? apiBaseUrl.trim() : "",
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
        console.warn(
            "Using default Showcase runtime configuration.",
            error,
        );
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
