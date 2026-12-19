import type { EffectiveAccess } from "./access.model";

export interface UserProfile {
    readonly id: string;
    readonly name: string;
    readonly email: string;
}

export interface AuthSession {
    readonly user: UserProfile;
    readonly groups: readonly string[];
    readonly access: EffectiveAccess;
    readonly expiresAt: number;
}
