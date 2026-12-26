export type WidgetLifecycleStatus =
    "experimental" | "active" | "deprecated" | "retired";

export type WidgetLifecycleDispositionKind = "replace" | "merge" | "remove";

export interface WidgetLifecycleDisposition {
    readonly kind: WidgetLifecycleDispositionKind;
    readonly targetWidgetType?: string;
    readonly targetDate?: string;
}

export interface WidgetLifecycleState {
    readonly status: WidgetLifecycleStatus;
    readonly since: string | null;
    readonly reviewBy: string | null;
    readonly disposition: WidgetLifecycleDisposition | null;
    readonly notes: string | null;
}

export interface WidgetOwnershipSummary {
    readonly maintainers: readonly string[];
    readonly reviewers: readonly string[];
    readonly supportedEnvironments: readonly string[];
    readonly supportRunbook: string | null;
}

export interface WidgetReleaseSummary {
    readonly releaseId: string;
    readonly version: string;
    readonly available: boolean;
    readonly disabled: boolean;
    readonly disabledReason: string | null;
}

export interface WidgetCompositionReference {
    readonly workflowId: string;
    readonly placements: number;
    readonly publishedEnvironments: readonly string[];
}

export interface WidgetCompositionSummary {
    readonly placementCount: number;
    readonly workflows: readonly WidgetCompositionReference[];
}

export interface WidgetSavedUsage {
    readonly placements: number;
    readonly users: number;
}

export interface WidgetUsageSummary {
    readonly renders: number;
    readonly activeUsers: number;
    readonly loadFailures: number;
    readonly lastUsedAt: string | null;
}

export interface WidgetCapabilitySummary {
    readonly publishes: readonly string[];
    readonly subscribes: readonly string[];
    readonly stateSchemaVersion: number | null;
}

export interface WidgetLifecycleEntry {
    readonly widgetType: string;
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly capabilities: WidgetCapabilitySummary;
    readonly projectId: string;
    readonly domainId: string;
    readonly widgetGroupId: string;
    readonly directory: string;
    readonly lifecycle: WidgetLifecycleState;
    readonly ownership: WidgetOwnershipSummary;
    readonly release: WidgetReleaseSummary | null;
    readonly compositions: WidgetCompositionSummary;
    readonly saved: WidgetSavedUsage;
    readonly usage: WidgetUsageSummary;
    readonly retirementBlockers: readonly string[];
}

export interface WidgetLifecycleSummary {
    readonly total: number;
    readonly active: number;
    readonly experimental: number;
    readonly deprecated: number;
    readonly retired: number;
    readonly available: number;
    readonly unreleased: number;
    readonly withUsage: number;
    readonly savedPlacements: number;
}

export interface WidgetLifecycleGroup {
    readonly id: string;
    readonly name: string;
    readonly description: string;
}

export interface WidgetLifecycleReport {
    readonly schemaVersion: number;
    readonly generatedAt: string;
    readonly environment: string;
    readonly groups: Readonly<Record<string, readonly WidgetLifecycleGroup[]>>;
    readonly summary: WidgetLifecycleSummary;
    readonly widgets: readonly WidgetLifecycleEntry[];
}

export interface WidgetLifecycleFilters {
    readonly query: string;
    readonly domainId: string;
    readonly widgetGroupId: string;
    readonly status: WidgetLifecycleStatus | "all";
    readonly attention:
        "all" | "unused" | "saved" | "blocked-retirement" | "review-due";
}
