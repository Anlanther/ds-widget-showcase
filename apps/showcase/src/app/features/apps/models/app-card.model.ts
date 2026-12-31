import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import type {
    CatalogApp,
    CatalogAppOrigin,
    WorkspaceLayoutMode,
} from "./catalog-app.model";

export interface AppWorkspaceDefinition {
    readonly key: string;
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly layoutMode: WorkspaceLayoutMode;
    readonly widgetTypes: readonly string[];
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}

export interface AppCardItem {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly meta: string;
    readonly metaIcon: string;
    readonly reason?: string;
    readonly origin: CatalogAppOrigin;
    readonly workspaces?: readonly AppWorkspaceDefinition[];
    readonly locked?: boolean;
    readonly lockReason?: string;
    readonly readOnly?: boolean;
    readonly readOnlyReason?: string;
}

export function catalogAppToCard(
    app: CatalogApp,
    reason?: string,
): AppCardItem {
    return {
        id: app.id,
        name: app.name,
        slug: app.slug,
        description: app.description,
        category: app.category,
        tags: app.tags,
        icon: app.icon,
        iconTone: app.iconTone,
        meta: app.origin === "builtin" ? "Built-in app" : "Managed app",
        metaIcon: app.origin === "builtin" ? "layers" : "sparkles",
        reason,
        origin: app.origin,
        workspaces: app.workspaces,
    };
}
