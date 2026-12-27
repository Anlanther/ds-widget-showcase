import type { WidgetFrameConfig } from "@shared-state/shared-state";

export interface CompositionPlacement {
    readonly placementId: string;
    readonly widgetType: string;
    readonly x: number;
    readonly y: number;
    readonly cols: number;
    readonly rows: number;
}

export interface CompositionLink {
    readonly message: string;
    readonly publisher: string;
    readonly subscribers: readonly string[];
}

export interface CompositionWorkspace {
    readonly key: string;
    readonly widgetTypes: readonly string[];
    readonly placements: readonly CompositionPlacement[];
    readonly requiredLinks: readonly CompositionLink[];
}

export interface PortableCompositionDefinition {
    readonly schemaVersion: number;
    readonly workflowId: string;
    readonly appId: string;
    readonly ownerProjectId: string;
    readonly workspaces: readonly CompositionWorkspace[];
}

export interface CompositionDefinition extends PortableCompositionDefinition {
    readonly revision: number;
    readonly updatedAt: string;
}

export interface CompositionExportDocument {
    readonly kind: "composition-export";
    readonly exportVersion: number;
    readonly workflowId: string;
    readonly revision?: number;
    readonly exportedAt: string;
    readonly definition: PortableCompositionDefinition;
}

export interface CompositionPublication {
    readonly environment: string;
    readonly workflowId: string;
    readonly appId: string;
    readonly ownerProjectId: string;
    readonly definitionRevision: number;
    readonly publicationRevision: number;
    readonly catalogueRevision: number;
    readonly publishedAt: string;
    readonly publishedBy: string;
    readonly approvedBy: readonly string[];
    readonly reason?: string;
}

export interface PublishedComposition extends CompositionDefinition {
    readonly publication: CompositionPublication;
}

export interface PublishedCompositionsResponse {
    readonly environment: string;
    readonly catalogueRevision: number;
    readonly compositions: readonly PublishedComposition[];
}

export interface ProjectSummary {
    readonly projectId: string;
    readonly domainId: string;
    readonly description: string;
    readonly supportedEnvironments: readonly string[];
    readonly workflowMaintainer: boolean;
}

export interface CatalogueWidgetCapabilities {
    readonly type: string;
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: string;
    readonly defaultCols: number;
    readonly defaultRows: number;
    readonly publishes: readonly string[];
    readonly subscribes: readonly string[];
    readonly frame?: WidgetFrameConfig;
}

export interface CatalogueSearchEntry {
    readonly widgetType: string;
    readonly container: string;
    readonly projectId: string;
    readonly domainId?: string;
    readonly releaseId: string;
    readonly version: string;
    readonly remoteEntry: string;
    readonly metadata: CatalogueWidgetCapabilities;
    readonly disabled: boolean;
    readonly disabledReason?: string;
    readonly available: boolean;
}

export interface CatalogueSearchResponse {
    readonly environment: string;
    readonly catalogueRevision: number;
    readonly query: string;
    readonly total: number;
    readonly entries: readonly CatalogueSearchEntry[];
}

export interface CompositionImportResult {
    readonly imported: boolean;
    readonly unchanged: boolean;
    readonly revision: number;
    readonly definition: CompositionDefinition;
    readonly dryRun?: boolean;
}

export interface CompositionPublishResult {
    readonly publication: CompositionPublication;
    readonly definition: CompositionDefinition;
    readonly catalogueRevision: number;
    readonly dryRun?: boolean;
}
