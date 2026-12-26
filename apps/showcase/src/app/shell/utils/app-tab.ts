import type { DsBadgeVariant } from "@design-system/ui";
import type {
    AppCardItem,
    AppWorkspaceDefinition,
} from "../../features/apps/models/app-card.model";
import type { WorkspaceConfig } from "../../features/workbench/models/workbench.model";
import type { ShellTab } from "../models/shell-tab.model";

const APP_TAB_ID_PREFIX = "app:";

export const DEFAULT_APP_WORKSPACE_KEY = "workspace";

export function appTabId(appId: string): string {
    return `${APP_TAB_ID_PREFIX}${appId}`;
}

export function appWorkspaceId(
    tabId: string,
    key: string = DEFAULT_APP_WORKSPACE_KEY,
): string {
    return `${tabId}:${key}`;
}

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
    const definitions: readonly AppWorkspaceDefinition[] = card.workspaces
        ?.length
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
