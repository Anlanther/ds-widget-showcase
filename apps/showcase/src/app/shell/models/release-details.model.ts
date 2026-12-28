export type ShowcaseRuntimeKind =
    "local" | "github-pages" | "production" | "unknown";

export interface RunningAppDetails {
    readonly runtimeKind: ShowcaseRuntimeKind;
    readonly url: string;
    readonly version: string | null;
    readonly commit: string | null;
    readonly servedAt: string | null;
    readonly builtAt: string | null;
    readonly deployedAt: string | null;
    readonly deploymentTag: string | null;
    readonly deploymentUrl: string | null;
    readonly discoveryMode: "manifest" | "catalogue";
    readonly sourceUrl: string;
    readonly apiBaseUrl: string;
    readonly apiAuthMode: string;
    readonly catalogueEnvironment: string | null;
    readonly catalogueRevision: number | null;
}

export interface LoadedWidgetDetails {
    readonly widgetType: string;
    readonly name: string;
    readonly container: string;
    readonly projectId: string | null;
    readonly releaseId: string | null;
    readonly version: string | null;
    readonly widgetGroupName: string | null;
    readonly disabled: boolean;
    readonly disabledReason: string | null;
}

export interface LoadedWidgetFailure {
    readonly container: string;
    readonly message: string;
}

export interface LoadedWidgetCatalog {
    readonly widgets: readonly LoadedWidgetDetails[];
    readonly failures: readonly LoadedWidgetFailure[];
}

export function resolveShowcaseRuntimeKind(
    environment: string,
    hostname: string,
): ShowcaseRuntimeKind {
    const normalized = environment.trim().toLowerCase();
    if (normalized === "local") {
        return "local";
    }
    if (normalized === "github-pages") {
        return "github-pages";
    }
    if (normalized === "production") {
        return "production";
    }
    const normalizedHostname = hostname.trim().toLowerCase();
    return normalizedHostname === "localhost" ||
        normalizedHostname === "127.0.0.1" ||
        normalizedHostname === "::1" ||
        normalizedHostname.endsWith(".localhost")
        ? "local"
        : "unknown";
}

export function showcaseRuntimeLabel(kind: ShowcaseRuntimeKind): string {
    switch (kind) {
        case "local":
            return "Local";
        case "github-pages":
            return "Deployed - GitHub Pages";
        case "production":
            return "Deployed - Production";
        default:
            return "Unknown runtime";
    }
}
