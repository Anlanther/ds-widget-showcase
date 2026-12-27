import { userRoleLabel } from "../../core/state/access.model";
import type { UserRole } from "../../core/state/access.model";

export interface ShellSessionSummary {
    readonly roleLabel: string;
    readonly hasRole: boolean;
    readonly groups: readonly string[];
}

export function buildSessionSummary(
    role: UserRole | null,
    groupValues: readonly string[],
): ShellSessionSummary {
    return {
        roleLabel: role ? userRoleLabel(role) : "No workspace role",
        hasRole: role !== null,
        groups: [...new Set(groupValues)],
    };
}
