export const APPS_TAB_ID = "apps";
export const COMPOSITIONS_TAB_ID = "compositions";
export const WIDGET_LIFECYCLE_TAB_ID = "widget-lifecycle";

const ADMIN_ONLY_TAB_IDS = new Set<string>([
    COMPOSITIONS_TAB_ID,
    WIDGET_LIFECYCLE_TAB_ID,
]);

export function isAdminOnlyTab(tabId: string): boolean {
    return ADMIN_ONLY_TAB_IDS.has(tabId);
}

export const SHELL_TAB_GROUPS = {
    fixed: "fixed",
    workspaces: "workspaces",
} as const;
