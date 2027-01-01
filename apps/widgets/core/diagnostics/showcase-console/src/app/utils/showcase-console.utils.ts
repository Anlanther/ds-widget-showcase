import {
    hostAccessPolicyId,
    type HostAccessPolicy,
    type HostCommandResult,
} from "@interop/interop";
import type {
    ShowcaseConsoleAccessLevel,
    ShowcaseConsoleStatus,
} from "../models/showcase-console.model";

export function statusFromCommandResult(
    result: HostCommandResult,
    successMessage: string,
): ShowcaseConsoleStatus {
    return result.ok
        ? { ok: true, message: successMessage }
        : { ok: false, message: result.reason };
}

export function findWorkspacePolicy(
    policies: readonly HostAccessPolicy[],
    appId: string,
    workspaceKey: string,
): HostAccessPolicy | undefined {
    const id = hostAccessPolicyId({
        kind: "workspace",
        appId,
        workspaceKey,
    });
    return policies.find((policy) => policy.id === id);
}

export function workspacePolicyLabel(
    policy: HostAccessPolicy | undefined,
): string {
    if (!policy) {
        return "Default: visible";
    }
    if (policy.visibleTo) {
        return "Restricted audience";
    }
    const levels = [...new Set(policy.rules.map((rule) => rule.level))];
    return levels.length > 0 ? levels.join(", ") : "Default: visible";
}

export function buildWorkspaceAccessPolicy(
    appId: string,
    workspaceKey: string,
    level: ShowcaseConsoleAccessLevel,
    roles: readonly string[],
    groups: readonly string[],
    reason: string,
): HostAccessPolicy {
    const resource = { kind: "workspace" as const, appId, workspaceKey };
    return {
        id: hostAccessPolicyId(resource),
        resource,
        rules:
            level === "visible"
                ? []
                : [
                      {
                          level,
                          ...(roles.length > 0 ? { roles } : {}),
                          ...(groups.length > 0 ? { groups } : {}),
                          ...(reason ? { reason } : {}),
                      },
                  ],
    };
}
