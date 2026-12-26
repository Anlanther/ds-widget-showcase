import type {
    EffectiveAccess,
    UserRole,
    WorkspaceCapabilities,
} from "./access.model";

export interface UserProfile {
    readonly id: string;
    readonly name: string;
    readonly email: string;
}

export interface AuthSession {
    readonly user: UserProfile;
    readonly role: UserRole;
    readonly groups: readonly string[];
    readonly teams: readonly string[];
    readonly workflowMaintainerProjects: readonly string[];
    readonly capabilities: WorkspaceCapabilities;
    readonly access: EffectiveAccess;
    readonly expiresAt: number;
}
