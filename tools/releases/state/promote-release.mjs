import { isNonEmptyString } from "../../shared/validation/validation.mjs";
import { failure } from "../../shared/results/results.mjs";
import {
    findReleaseDescriptor,
    validateReleaseDescriptor,
} from "../release-validation.mjs";
import {
    appendAudit,
    applyPointerTransition,
    approverTeams,
    buildPointerCandidate,
    ensureReleaseRecords,
    hasTeamAccess,
    pointersForEnvironment,
} from "./release-state-access.mjs";

export function promoteProjectRelease({
    state,
    registry,
    inventory,
    hostProfile,
    workspaceRoot,
    environment,
    projectId,
    releaseId,
    expectedRevision,
    reason,
    session,
    nowIso,
}) {
    ensureReleaseRecords(state);
    if (!isNonEmptyString(environment)) {
        return failure(400, "Release environment is required.");
    }
    const record = registry?.get(projectId);
    if (!record) {
        return failure(404, `Unknown project "${projectId}".`);
    }
    if (!record.supportedEnvironments.includes(environment)) {
        return failure(
            400,
            `Project "${projectId}" does not support environment "${environment}".`,
        );
    }
    if (!hasTeamAccess(session, approverTeams(record, environment))) {
        return failure(
            403,
            `Promoting a "${projectId}" release to ${environment} requires a release approver team for that environment.`,
        );
    }
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    if (!isNonEmptyString(releaseId)) {
        return failure(400, "releaseId is required.");
    }
    const descriptor = findReleaseDescriptor(
        state.releases.descriptors,
        projectId,
        releaseId,
    );
    if (!descriptor) {
        return failure(
            404,
            `Release "${releaseId}" for project "${projectId}" was not found.`,
        );
    }
    const descriptorErrors = validateReleaseDescriptor(descriptor, {
        fileName: `${descriptor.releaseId}.json`,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    });
    if (descriptorErrors.length > 0) {
        return failure(
            400,
            `Release descriptor is not compatible with the host: ${descriptorErrors[0]}`,
        );
    }
    const pointers = pointersForEnvironment(state, environment);
    const existingIndex = pointers.findIndex(
        (pointer) => pointer.projectId === projectId,
    );
    const existing = existingIndex >= 0 ? pointers[existingIndex] : undefined;
    const currentRevision = existing?.revision ?? 0;
    if (expectedRevision !== currentRevision) {
        return failure(
            409,
            existing
                ? `Release pointer revision conflict: expected ${expectedRevision}, current revision is ${currentRevision}.`
                : "Release pointer does not exist; expectedRevision must be 0.",
        );
    }
    const nextPointer = buildPointerCandidate({
        pointer: existing,
        environment,
        projectId,
        releaseId,
        revision: currentRevision + 1,
        session,
        nowIso,
        reason,
    });
    const transition = applyPointerTransition({
        state,
        environment,
        pointers,
        existingIndex,
        nextPointer,
        hostProfile,
        nowIso,
        sort: true,
        errorPrefix: "Release cannot be activated: ",
    });
    if (!transition.ok) {
        return failure(transition.status, transition.error);
    }
    const auditEntry = appendAudit(state, {
        action: "promote",
        environment,
        projectId,
        releaseId,
        previousReleaseId: existing?.releaseId ?? null,
        revision: nextPointer.revision,
        catalogueRevision: transition.revision,
        actor: nextPointer.updatedBy,
        actorTeams: nextPointer.approvedBy,
        ...(isNonEmptyString(reason) ? { reason } : {}),
        at: nowIso,
    });
    return {
        ok: true,
        pointer: nextPointer,
        catalogue: transition.catalogue,
        auditEntry,
    };
}
