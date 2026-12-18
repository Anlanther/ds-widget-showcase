import type { WidgetMetadata } from "@shared-state/shared-state";

export interface WidgetCatalogEntry {
    readonly container: string;
    readonly metadata: WidgetMetadata;
}

export interface WidgetCatalogFailure {
    readonly container: string;
    readonly message: string;
}

export interface WidgetCatalogData {
    readonly entries: readonly WidgetCatalogEntry[];
    readonly failures: readonly WidgetCatalogFailure[];
}
