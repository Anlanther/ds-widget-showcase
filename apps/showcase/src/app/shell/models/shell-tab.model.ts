import type { DsBadgeVariant } from "@design-system/ui";
import { appTabId, appWorkspaceId } from "../../core/state/app-identity";
import type {
    AppCardItem,
    AppWorkspaceDefinition,
} from "../../features/apps/models/app-card.model";
import type {
    TabConfig,
    WorkspaceConfig,
} from "../../features/workbench/models/workbench.model";

export type ShellFixedPageKind =
    "apps" | "compositions" | "access" | "widget-lifecycle";

export interface ShellFixedTabDescriptor {
    readonly id: string;
    readonly kind: ShellFixedPageKind;
    readonly segment: string;
    readonly label: string;
    readonly icon: string;
}

export interface ShellTab extends TabConfig {
    readonly slug: string;
}

const DEFAULT_APP_WORKSPACE_KEY = "workspace";

function defaultWorkspaceDefinition(card: AppCardItem): AppWorkspaceDefinition {
    return {
        key: DEFAULT_APP_WORKSPACE_KEY,
        label: card.name,
        icon: card.icon,
        description: card.description,
        layoutMode: "fit",
        widgetTypes: [],
    };
}

function toWorkspaceConfig(
    tabId: string,
    definition: AppWorkspaceDefinition,
): WorkspaceConfig {
    const workspace: WorkspaceConfig = {
        id: appWorkspaceId(tabId, definition.key),
        key: definition.key,
        label: definition.label,
        icon: definition.icon,
        description: definition.description,
        layoutMode: definition.layoutMode,
        widgetTypes: [...definition.widgetTypes],
        widgets: [],
    };
    if (!definition.badge) {
        return workspace;
    }
    const badgeVariant: DsBadgeVariant = definition.badgeVariant ?? "neutral";
    return {
        ...workspace,
        badge: definition.badge,
        badgeVariant,
    };
}

export function createAppTab(card: AppCardItem): ShellTab {
    const id = appTabId(card.id);
    const definitions: readonly AppWorkspaceDefinition[] =
        card.workspaces !== undefined
            ? card.workspaces
            : [defaultWorkspaceDefinition(card)];
    return {
        id,
        label: card.name,
        icon: card.icon,
        slug: card.slug,
        workspaces: definitions.map((definition) =>
            toWorkspaceConfig(id, definition),
        ),
    };
}
