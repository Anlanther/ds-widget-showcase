export const USER_ROLES = [
    "workspace-admin",
    "workspace-member",
    "workspace-viewer",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
    "workspace-admin": "Workspace admin",
    "workspace-member": "Workspace member",
    "workspace-viewer": "Workspace viewer",
};

export function userRoleLabel(role: UserRole): string {
    return USER_ROLE_LABELS[role];
}

export interface WorkspaceCapabilities {
    readonly manageWidgets: boolean;
    readonly manageWorkspaces: boolean;
    readonly manageApps: boolean;
    readonly switchAppChannel: boolean;
}

export const NO_WORKSPACE_CAPABILITIES: WorkspaceCapabilities = {
    manageWidgets: false,
    manageWorkspaces: false,
    manageApps: false,
    switchAppChannel: false,
};

export function isUserRole(value: unknown): value is UserRole {
    return typeof value === "string" && USER_ROLES.includes(value as UserRole);
}

export type AccessLevel = "visible" | "locked" | "hidden";

export interface AccessDecision {
    readonly level: AccessLevel;
    readonly reason?: string;
}

export interface EffectiveAccess {
    readonly apps: Readonly<Record<string, AccessDecision>>;
    readonly workspaces: Readonly<Record<string, AccessDecision>>;
    readonly widgets: Readonly<
        Record<string, Readonly<Record<string, AccessDecision>>>
    >;
}

export const VISIBLE_ACCESS: AccessDecision = { level: "visible" };

export const EMPTY_ACCESS: EffectiveAccess = {
    apps: {},
    workspaces: {},
    widgets: {},
};

const ACCESS_WEIGHT: Readonly<Record<AccessLevel, number>> = {
    visible: 0,
    locked: 1,
    hidden: 2,
};

export function combineAccess(
    ...decisions: readonly AccessDecision[]
): AccessDecision {
    let result = VISIBLE_ACCESS;
    for (const decision of decisions) {
        if (ACCESS_WEIGHT[decision.level] > ACCESS_WEIGHT[result.level]) {
            result = decision;
        }
    }
    return result;
}

export function appIdForTabId(tabId: string): string {
    return tabId.startsWith("app:") ? tabId.slice(4) : `seed:${tabId}`;
}
