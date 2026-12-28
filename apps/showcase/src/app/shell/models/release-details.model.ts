export type ShowcaseReleaseEnvironment = "local" | "development" | "preview";

export type ReleaseDataEnvironment = Exclude<
    ShowcaseReleaseEnvironment,
    "local"
>;

export const DEFAULT_SHOWCASE_RELEASE_ENVIRONMENT: ShowcaseReleaseEnvironment =
    "local";

export interface ReleaseEnvironmentOption {
    readonly value: ShowcaseReleaseEnvironment;
    readonly label: string;
    readonly description: string;
}

export const RELEASE_ENVIRONMENT_OPTIONS: readonly ReleaseEnvironmentOption[] =
    [
        {
            value: "local",
            label: "LOCAL",
            description: "Local development runtime",
        },
        {
            value: "development",
            label: "DEVELOPMENT",
            description: "Non-production verification environment",
        },
        {
            value: "preview",
            label: "PREVIEW",
            description: "Early build preview environment",
        },
    ];

export function isShowcaseReleaseEnvironment(
    value: unknown,
): value is ShowcaseReleaseEnvironment {
    return value === "local" || value === "development" || value === "preview";
}

export function releaseEnvironmentLabel(value: string): string {
    return value.replace(/[-_]+/g, " ").toUpperCase();
}

export interface ShowcaseBuildSummary {
    readonly environment: string;
    readonly version: string | null;
    readonly commit: string | null;
    readonly builtAt: string | null;
    readonly releaseTag: string | null;
    readonly discoveryMode: "manifest" | "catalogue";
    readonly sourceUrl: string;
    readonly apiBaseUrl: string;
    readonly apiAuthMode: string;
    readonly catalogueEnvironment: string | null;
    readonly catalogueRevision: number | null;
}

export interface LocalWidgetDetails {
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

export interface LocalWidgetFailure {
    readonly container: string;
    readonly message: string;
}

export interface LocalReleaseDetails {
    readonly widgets: readonly LocalWidgetDetails[];
    readonly failures: readonly LocalWidgetFailure[];
}

export interface ReleaseWidgetDetails {
    readonly widgetType: string;
    readonly version: string;
}

export interface ProjectReleaseDetails {
    readonly projectId: string;
    readonly releaseId: string;
    readonly revision: number | null;
    readonly previousReleaseId: string | null;
    readonly updatedAt: string | null;
    readonly updatedBy: string | null;
    readonly reason: string | null;
    readonly buildCommit: string | null;
    readonly widgets: readonly ReleaseWidgetDetails[];
    readonly testEvidenceCount: number;
    readonly missingDescriptor: boolean;
}

export interface DisabledWidgetDetails {
    readonly widgetType: string;
    readonly projectId: string | null;
    readonly releaseId: string | null;
    readonly reason: string | null;
    readonly disabledAt: string | null;
    readonly disabledBy: string | null;
}

export interface EnvironmentReleaseDetails {
    readonly environment: ReleaseDataEnvironment;
    readonly catalogueRevision: number | null;
    readonly generatedAt: string | null;
    readonly releases: readonly ProjectReleaseDetails[];
    readonly disabledWidgets: readonly DisabledWidgetDetails[];
}
