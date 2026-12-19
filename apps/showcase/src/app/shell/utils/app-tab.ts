import type { AppCardItem } from "../../features/apps/models/app-card.model";
import type { ShellTab } from "../models/shell-tab.model";

const APP_TAB_ID_PREFIX = "app:";
const APP_WORKSPACE_ID_SUFFIX = ":workspace";

export function appTabId(appId: string): string {
    return `${APP_TAB_ID_PREFIX}${appId}`;
}

function appWorkspaceId(tabId: string): string {
    return `${tabId}${APP_WORKSPACE_ID_SUFFIX}`;
}

export function createAppTab(card: AppCardItem): ShellTab {
    const id = appTabId(card.id);
    return {
        id,
        label: card.name,
        icon: card.icon,
        slug: card.slug,
        widgetTypes: card.widgetTypes,
        workspaces: [
            {
                id: appWorkspaceId(id),
                label: card.name,
                icon: card.icon,
                description: card.description,
                widgets: [],
            },
        ],
    };
}
