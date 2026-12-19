import type { AccessDecision } from "../../../core/state/access.model";
import type { AppCardItem } from "../models/app-card.model";

export function decorateAppCard(
    card: AppCardItem,
    decision: AccessDecision,
): AppCardItem | undefined {
    if (decision.level === "hidden") {
        return undefined;
    }
    if (decision.level === "locked") {
        return {
            ...card,
            locked: true,
            lockReason:
                decision.reason ?? "You do not have access to this app.",
        };
    }
    return {
        ...card,
        locked: false,
        lockReason: undefined,
    };
}
