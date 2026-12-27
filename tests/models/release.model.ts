export interface PointerResponse {
    readonly projectId?: string;
    readonly releaseId?: string;
    readonly revision?: number;
    readonly previousReleaseId?: string | null;
}

export interface CatalogueEntry {
    readonly widgetType: string;
    readonly version: string;
    readonly releaseId: string;
    readonly projectId: string;
    readonly remoteEntry: string;
    readonly disabled: boolean;
    readonly disabledReason?: string;
}

export interface CatalogueResponse {
    readonly environment: string;
    readonly catalogueRevision: number;
    readonly entries: readonly CatalogueEntry[];
}

export interface PointerMutationResponse {
    readonly pointer?: PointerResponse;
    readonly catalogueRevision?: number;
    readonly audit?: { readonly action?: string; readonly reason?: string };
}
