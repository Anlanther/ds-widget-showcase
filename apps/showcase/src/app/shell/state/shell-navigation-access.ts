import type { AccessDecision } from "../../core/state/access.model";
import type { ShellNavigationResult } from "./shell-navigation.model";

export function isOpenableTabDecision(decision: AccessDecision): boolean {
    return decision.level !== "locked" && decision.level !== "hidden";
}

export function deniedTargetResult(
    label: "App" | "Workspace",
    id: string,
    decision: AccessDecision,
): ShellNavigationResult | null {
    if (decision.level === "hidden") {
        return {
            ok: false,
            reason: decision.reason ?? `${label} "${id}" is not available.`,
        };
    }
    if (decision.level === "locked") {
        return {
            ok: false,
            reason: decision.reason ?? `${label} "${id}" is locked.`,
        };
    }
    return null;
}
