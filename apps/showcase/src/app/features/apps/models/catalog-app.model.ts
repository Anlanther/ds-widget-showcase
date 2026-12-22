import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";

export type CatalogAppOrigin = "builtin" | "managed";

export interface CatalogWorkspace {
    readonly key: string;
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly widgetTypes: readonly string[];
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface CatalogApp {
    readonly id: string;
    readonly slug: string;
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly origin: CatalogAppOrigin;
    readonly workspaces: readonly CatalogWorkspace[];
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface AppEditorValue {
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
}

export interface CatalogWorkspaceInput {
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}
