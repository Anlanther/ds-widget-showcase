import type { ShellFixedTabDescriptor } from "../models/shell-tab.model";

export const APPS_TAB_ID = "apps";
export const COMPOSITIONS_TAB_ID = "compositions";
export const ACCESS_TAB_ID = "access";
export const WIDGET_LIFECYCLE_TAB_ID = "widget-lifecycle";

const ADMIN_ONLY_TAB_IDS = new Set<string>([
    COMPOSITIONS_TAB_ID,
    ACCESS_TAB_ID,
    WIDGET_LIFECYCLE_TAB_ID,
]);

export function isAdminOnlyTab(tabId: string): boolean {
    return ADMIN_ONLY_TAB_IDS.has(tabId);
}

export const SHELL_TAB_GROUPS = {
    fixed: "fixed",
    workspaces: "workspaces",
} as const;

export const SHELL_FIXED_TABS: readonly ShellFixedTabDescriptor[] = [
    {
        id: APPS_TAB_ID,
        kind: "apps",
        segment: "apps",
        label: "Apps",
        icon: "grid",
    },
    {
        id: COMPOSITIONS_TAB_ID,
        kind: "compositions",
        segment: "compositions",
        label: "Compositions",
        icon: "sliders",
    },
    {
        id: ACCESS_TAB_ID,
        kind: "access",
        segment: "access",
        label: "Access",
        icon: "lock",
    },
    {
        id: WIDGET_LIFECYCLE_TAB_ID,
        kind: "widget-lifecycle",
        segment: "widget-lifecycle",
        label: "Lifecycle",
        icon: "activity",
    },
];

const FIXED_TAB_BY_ID = new Map(SHELL_FIXED_TABS.map((tab) => [tab.id, tab]));
const FIXED_TAB_BY_SEGMENT = new Map(
    SHELL_FIXED_TABS.map((tab) => [tab.segment, tab]),
);

export function shellFixedTabById(
    id: string,
): ShellFixedTabDescriptor | undefined {
    return FIXED_TAB_BY_ID.get(id);
}

export function shellFixedTabBySegment(
    segment: string,
): ShellFixedTabDescriptor | undefined {
    return FIXED_TAB_BY_SEGMENT.get(segment);
}

export function isShellFixedTabId(id: string): boolean {
    return FIXED_TAB_BY_ID.has(id);
}
