const APP_TAB_ID_PREFIX = "app:";

export function appTabId(appId: string): string {
    return `${APP_TAB_ID_PREFIX}${appId}`;
}

export function appWorkspaceId(tabId: string, key: string): string {
    return `${tabId}:${key}`;
}

export function appIdForTabId(tabId: string): string {
    return tabId.startsWith(APP_TAB_ID_PREFIX)
        ? tabId.slice(APP_TAB_ID_PREFIX.length)
        : `seed:${tabId}`;
}
