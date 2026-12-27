import { isNonEmptyString } from "../../shared/validation/validation.mjs";
import { failure } from "../../shared/results/results.mjs";
import {
    findReleaseDescriptor,
    validateReleaseCompatibility,
} from "../release-validation.mjs";
import {
    appendAudit,
    ensureReleaseRecords,
    pointersForEnvironment,
} from "./release-state-access.mjs";
import {
    approverTeams,
    buildCatalogueCandidate,
    buildPointerCandidate,
    candidatePointers,
    commitPointer,
    hasTeamAccess,
} from "./release-action-pipeline.mjs";

export function rollbackProjectRelease({
    state,
    registry,
    inventory,
    hostProfile,
    workspaceRoot,
    environment,
    projectId,
    expectedRevision,
    failedReleaseId,
    reason,
    session,
    nowIso,
}) {
    ensureReleaseRecords(state);
    const record = registry?.get(projectId);
    if (!record) {
        return failure(404, `Unknown project "${projectId}".`);
    }
    if (!hasTeamAccess(session, approverTeams(record, environment))) {
        return failure(
            403,
            `Rolling back a "${projectId}" release in ${environment} requires a release approver team for that environment.`,
        );
    }
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    const pointers = pointersForEnvironment(state, environment);
    const existingIndex = pointers.findIndex(
        (pointer) => pointer.projectId === projectId,
    );
    if (existingIndex < 0) {
        return failure(
            404,
            `No release pointer exists for project "${projectId}" in ${environment}.`,
        );
    }
    const existing = pointers[existingIndex];
    if (expectedRevision !== existing.revision) {
        return failure(
            409,
            `Release pointer revision conflict: expected ${expectedRevision}, current revision is ${existing.revision}.`,
        );
    }
    if (
        isNonEmptyString(failedReleaseId) &&
        existing.releaseId !== failedReleaseId
    ) {
        return failure(
            409,
            `Release "${failedReleaseId}" is not the current release for "${projectId}" in ${environment}; the pointer already moved to "${existing.releaseId}".`,
        );
    }
    const previousReleaseId = existing.previousReleaseId;
    if (!isNonEmptyString(previousReleaseId)) {
        return failure(
            400,
            `Project "${projectId}" has no previous release to restore in ${environment}.`,
        );
    }
    const previousDescriptor = findReleaseDescriptor(
        state.releases.descriptors,
        projectId,
        previousReleaseId,
    );
    if (!previousDescriptor) {
        return failure(
            400,
            `Previous release "${previousReleaseId}" for project "${projectId}" is not available.`,
        );
    }
    const descriptorErrors = validateReleaseCompatibility(previousDescriptor, {
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    });
    if (descriptorErrors.length > 0) {
        return failure(
            400,
            `Previous release is not compatible with the host: ${descriptorErrors[0]}`,
        );
    }
    const nextPointer = buildPointerCandidate({
        pointer: existing,
        environment,
        projectId,
        releaseId: previousReleaseId,
        revision: existing.revision + 1,
        session,
        nowIso,
        reason,
    });
    nextPointer.previousReleaseId = existing.releaseId;
    const pointerCandidates = candidatePointers(
        pointers,
        existingIndex,
        nextPointer,
    );
    const candidateCatalogue = buildCatalogueCandidate({
        state,
        environment,
        pointers: pointerCandidates,
        hostProfile,
        nowIso,
    });
    if (candidateCatalogue.errors.length > 0) {
        return failure(
            400,
            `Release cannot be restored: ${candidateCatalogue.errors[0]}`,
        );
    }
    commitPointer(pointers, existingIndex, nextPointer);
    state.catalogues.snapshots[environment] = candidateCatalogue.snapshot;
    const auditEntry = appendAudit(state, {
        action: "rollback",
        environment,
        projectId,
        fromReleaseId: existing.releaseId,
        toReleaseId: previousReleaseId,
        failedReleaseId: failedReleaseId ?? existing.releaseId,
        revision: nextPointer.revision,
        catalogueRevision: candidateCatalogue.revision,
        actor: nextPointer.updatedBy,
        actorTeams: nextPointer.approvedBy,
        ...(isNonEmptyString(reason) ? { reason } : {}),
        at: nowIso,
    });
    return {
        ok: true,
        pointer: nextPointer,
        catalogue: candidateCatalogue.snapshot,
        auditEntry,
    };
}
