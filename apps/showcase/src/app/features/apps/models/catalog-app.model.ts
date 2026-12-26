import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";

export type CatalogAppOrigin = "builtin" | "managed";

export const WORKSPACE_LAYOUT_MODES = ["fit", "scroll"] as const;
export type WorkspaceLayoutMode = (typeof WORKSPACE_LAYOUT_MODES)[number];
export const DEFAULT_WORKSPACE_LAYOUT_MODE: WorkspaceLayoutMode = "fit";

export function isWorkspaceLayoutMode(
    value: unknown,
): value is WorkspaceLayoutMode {
    return (
        typeof value === "string" &&
        WORKSPACE_LAYOUT_MODES.includes(value as WorkspaceLayoutMode)
    );
}

export interface CatalogWorkspace {
    readonly key: string;
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly layoutMode: WorkspaceLayoutMode;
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
    readonly layoutMode: WorkspaceLayoutMode;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}
