import { isNonEmptyString } from "../../shared/validation/validation.mjs";
import {
    compositionFailure as failure,
    isWorkflowMaintainer,
} from "./composition-records.mjs";

export function authorizeCompositionWrite({
    session,
    registry,
    existing,
    nextOwnerProjectId,
}) {
    const ownerIds = new Set();
    if (existing && isNonEmptyString(existing.ownerProjectId)) {
        ownerIds.add(existing.ownerProjectId);
    }
    if (isNonEmptyString(nextOwnerProjectId)) {
        ownerIds.add(nextOwnerProjectId);
    }
    if (ownerIds.size === 0) {
        return failure(400, "Composition requires an ownerProjectId.");
    }
    for (const ownerId of ownerIds) {
        const record = registry?.get?.(ownerId);
        if (!record) {
            return failure(
                400,
                `ownerProjectId "${ownerId}" is not registered in configuration/projects.`,
            );
        }
        if (!isWorkflowMaintainer(session, record)) {
            return failure(
                403,
                existing && existing.ownerProjectId !== ownerId
                    ? `Transferring this composition to "${ownerId}" requires a maintainer or reviewer team for that project.`
                    : `Editing a "${ownerId}" composition requires a project maintainer or reviewer team.`,
            );
        }
    }
    return { ok: true };
}
