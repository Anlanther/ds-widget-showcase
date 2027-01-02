import {
    EMPTY_ACCESS,
    NO_WORKSPACE_CAPABILITIES,
    type AccessDecision,
    type EffectiveAccess,
    type UserRole,
    type WorkspaceCapabilities,
} from "../../src/app/core/state/access.model";
import type {
    AccessPolicy,
    AccessPolicyAppTarget,
    AccessPolicyPrincipals,
    AccessPolicyTargets,
} from "../../src/app/core/state/access-policy.model";
import type {
    AuthSession,
    UserProfile,
} from "../../src/app/core/state/auth.model";

export function createMockUserProfile(
    overrides: Partial<UserProfile> = {},
): UserProfile {
    return {
        id: "user-ada",
        name: "Ada Lovelace",
        email: "ada@example.test",
        ...overrides,
    };
}

export function createMockWorkspaceCapabilities(
    overrides: Partial<WorkspaceCapabilities> = {},
): WorkspaceCapabilities {
    return {
        ...NO_WORKSPACE_CAPABILITIES,
        ...overrides,
    };
}

export function createMockAccessDecision(
    level: AccessDecision["level"] = "visible",
    reason?: string,
): AccessDecision {
    return reason ? { level, reason } : { level };
}

export function createMockEffectiveAccess(
    overrides: Partial<EffectiveAccess> = {},
): EffectiveAccess {
    return {
        ...EMPTY_ACCESS,
        ...overrides,
    };
}

export function createMockAuthSession(
    overrides: Partial<AuthSession> = {},
): AuthSession {
    return {
        user: createMockUserProfile(),
        role: "workspace-admin",
        groups: ["core-team"],
        teams: ["Core"],
        capabilities: createMockWorkspaceCapabilities({
            manageWidgets: true,
            manageWorkspaces: true,
            manageApps: true,
            manageAccess: true,
            switchAppChannel: true,
        }),
        access: createMockEffectiveAccess(),
        expiresAt: 1798761600000,
        ...overrides,
    };
}

export function createMockAccessPolicyTargets(): AccessPolicyTargets {
    const app: AccessPolicyAppTarget = {
        id: "core-dashboard",
        slug: "core-dashboard",
        name: "Core Dashboard",
        icon: "grid",
        workspaces: [
            {
                key: "typical-dashboard",
                label: "Typical Dashboard",
                description: "Combine filters, data grids, and charts.",
            },
        ],
    };
    return {
        apps: [app],
        widgetTypes: ["core-grid", "core-chart"],
    };
}

export function createMockAccessPolicyPrincipals(): AccessPolicyPrincipals {
    return {
        roles: ["workspace-admin"],
        groups: ["core-team", "design-system"],
    };
}

export function createMockAccessPolicy(
    overrides: Partial<AccessPolicy> = {},
): AccessPolicy {
    return {
        id: "app:core-dashboard",
        resource: { kind: "app", appId: "core-dashboard" },
        visibleTo: { roles: ["workspace-admin"], groups: ["core-team"] },
        audienceReason: "Visible to internal teams.",
        rules: [
            {
                level: "readOnly",
                roles: ["workspace-admin"],
                reason: "Admins review configuration without editing.",
            },
        ],
        ...overrides,
    };
}
