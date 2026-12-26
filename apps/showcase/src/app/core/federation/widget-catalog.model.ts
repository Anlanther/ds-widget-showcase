import type { WidgetMetadata } from "@shared-state/shared-state";

export interface WidgetCatalogEntry {
    readonly container: string;
    readonly metadata: WidgetMetadata;
    readonly disabled?: boolean;
    readonly disabledReason?: string;
    readonly projectId?: string;
    readonly releaseId?: string;
    readonly version?: string;
    readonly domainId?: string;
    readonly widgetGroupId?: string;
    readonly widgetGroupName?: string;
}

export interface WidgetCatalogFailure {
    readonly container: string;
    readonly message: string;
}

export interface WidgetCatalogData {
    readonly entries: readonly WidgetCatalogEntry[];
    readonly failures: readonly WidgetCatalogFailure[];
    readonly catalogueRevision?: number;
    readonly environment?: string;
}

export interface DeployedCatalogueEntry {
    readonly widgetType: string;
    readonly container: string;
    readonly projectId: string;
    readonly releaseId: string;
    readonly version: string;
    readonly remoteEntry: string;
    readonly digest: string;
    readonly metadata: WidgetMetadata;
    readonly disabled: boolean;
    readonly disabledReason?: string;
    readonly domainId?: string;
    readonly widgetGroupId?: string;
    readonly widgetGroupName?: string;
}

export interface DeployedCatalogueSnapshot {
    readonly environment: string;
    readonly catalogueRevision: number;
    readonly generatedAt?: string;
    readonly entries: readonly DeployedCatalogueEntry[];
}
