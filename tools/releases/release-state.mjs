import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../projects/validation-primitives.mjs";
import { buildCatalogueSnapshot } from "./catalogue.mjs";
import {
    findReleaseDescriptor,
    validateReleaseCompatibility,
    validateReleaseDescriptor,
} from "./release-validation.mjs";

function failure(status, error) {
    return { ok: false, status, error };
}

function ensureReleaseRecords(state) {
    if (
        !isRecord(state.releases) ||
        !Array.isArray(state.releases["descriptors"])
    ) {
        state.releases = { seeded: true, descriptors: [] };
    }
    if (
        !isRecord(state.releasePointers) ||
        !isRecord(state.releasePointers["environments"])
    ) {
        state.releasePointers = { seeded: true, environments: {} };
    }
    if (
        !isRecord(state.catalogues) ||
        !isRecord(state.catalogues["snapshots"])
    ) {
        state.catalogues = { seeded: true, snapshots: {} };
    }
    if (
        !isRecord(state.disabledWidgets) ||
        !Array.isArray(state.disabledWidgets["entries"])
    ) {
        state.disabledWidgets = { seeded: true, entries: [] };
    }
    if (
        !isRecord(state.releaseAudit) ||
        !Array.isArray(state.releaseAudit["entries"])
    ) {
        state.releaseAudit = { seeded: true, entries: [] };
    }
    return state;
}

export function releaseDescriptorsFromState(state) {
    return ensureReleaseRecords(state).releases.descriptors;
}

export function pointersForEnvironment(state, environment) {
    const environments =
        ensureReleaseRecords(state).releasePointers.environments;
    if (!isRecord(environments[environment])) {
        environments[environment] = { environment, pointers: [] };
    }
    if (!Array.isArray(environments[environment]["pointers"])) {
        environments[environment]["pointers"] = [];
    }
    return environments[environment]["pointers"];
}

export function findPointerRecord(state, environment, projectId) {
    return pointersForEnvironment(state, environment).find(
        (pointer) => pointer.projectId === projectId,
    );
}

export function disabledWidgetEntries(state) {
    return ensureReleaseRecords(state).disabledWidgets.entries;
}

export function catalogueSnapshotFor(state, environment) {
    return ensureReleaseRecords(state).catalogues.snapshots[environment];
}

export function auditEntriesFromState(state) {
    return ensureReleaseRecords(state).releaseAudit.entries;
}

function appendAudit(state, entry) {
    ensureReleaseRecords(state).releaseAudit.entries.push(entry);
    return entry;
}

export function refreshCatalogueSnapshot(
    state,
    environment,
    { hostProfile, generatedAt, bump = true },
) {
    ensureReleaseRecords(state);
    const previous = state.catalogues.snapshots[environment];
    const previousRevision = isPositiveInteger(previous?.catalogueRevision)
        ? previous.catalogueRevision
        : 0;
    const revision = bump
        ? previousRevision + 1
        : Math.max(previousRevision, 1);
    const pointers = pointersForEnvironment(state, environment);
    const { snapshot, errors } = buildCatalogueSnapshot({
        environment,
        releaseDescriptors: state.releases.descriptors,
        pointers,
        disabledEntries: state.disabledWidgets.entries,
        hostProfile,
        revision,
        generatedAt,
    });
    if (errors.length > 0) {
        return { snapshot: previous, errors };
    }
    state.catalogues.snapshots[environment] = snapshot;
    return { snapshot, errors: [] };
}

function teamsForSession(session) {
    return Array.isArray(session?.teams)
        ? session.teams.filter(isNonEmptyString)
        : [];
}

function hasTeamAccess(session, allowedTeams) {
    const sessionTeams = new Set(teamsForSession(session));
    return (allowedTeams ?? []).some((team) => sessionTeams.has(team));
}

function approverTeams(record, environment) {
    return record?.releaseApprovers?.[environment] ?? [];
}

function coreMaintainerTeams(registry) {
    for (const record of registry?.values?.() ?? []) {
        if (record.domainId === "core") {
            return record.maintainers ?? [];
        }
    }
    return ["team-core"];
}

function validateDescriptorForActivation(descriptor, context) {
    const errors = validateReleaseCompatibility(descriptor, context);
    return errors;
}

function buildCandidatePointer(
    pointer,
    environment,
    projectId,
    releaseId,
    revision,
    session,
    nowIso,
    reason,
) {
    const approvedBy = teamsForSession(session).sort();
    const next = {
        environment,
        projectId,
        releaseId,
        revision,
        previousReleaseId: pointer?.releaseId ?? null,
        updatedAt: nowIso,
        updatedBy: session?.user?.id ?? "unknown",
        approvedBy,
    };
    if (isNonEmptyString(reason)) {
        next.reason = reason;
    }
    return next;
}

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
    const allowedApprovers = approverTeams(record, environment);
    if (!hasTeamAccess(session, allowedApprovers)) {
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
    const descriptorErrors = validateDescriptorForActivation(descriptor, {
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
    const nextPointer = buildCandidatePointer(
        existing,
        environment,
        projectId,
        releaseId,
        currentRevision + 1,
        session,
        nowIso,
        reason,
    );
    const candidatePointers =
        existingIndex >= 0
            ? pointers.map((pointer, index) =>
                  index === existingIndex ? nextPointer : pointer,
              )
            : [...pointers, nextPointer];
    const previousSnapshot = state.catalogues.snapshots[environment];
    const nextCatalogueRevision =
        (isPositiveInteger(previousSnapshot?.catalogueRevision)
            ? previousSnapshot.catalogueRevision
            : 0) + 1;
    const candidateCatalogue = buildCatalogueSnapshot({
        environment,
        releaseDescriptors: state.releases.descriptors,
        pointers: candidatePointers,
        disabledEntries: state.disabledWidgets.entries,
        hostProfile,
        revision: nextCatalogueRevision,
        generatedAt: nowIso,
    });
    if (candidateCatalogue.errors.length > 0) {
        return failure(
            400,
            `Release cannot be activated: ${candidateCatalogue.errors[0]}`,
        );
    }
    if (existingIndex >= 0) {
        pointers[existingIndex] = nextPointer;
    } else {
        pointers.push(nextPointer);
    }
    pointers.sort((first, second) =>
        first.projectId.localeCompare(second.projectId),
    );
    state.catalogues.snapshots[environment] = candidateCatalogue.snapshot;
    const auditEntry = appendAudit(state, {
        action: "promote",
        environment,
        projectId,
        releaseId,
        previousReleaseId: existing?.releaseId ?? null,
        revision: nextPointer.revision,
        catalogueRevision: nextCatalogueRevision,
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
    const allowedApprovers = approverTeams(record, environment);
    if (!hasTeamAccess(session, allowedApprovers)) {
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
    const descriptorErrors = validateDescriptorForActivation(
        previousDescriptor,
        { registry, inventory, hostProfile, workspaceRoot },
    );
    if (descriptorErrors.length > 0) {
        return failure(
            400,
            `Previous release is not compatible with the host: ${descriptorErrors[0]}`,
        );
    }
    const nextPointer = buildCandidatePointer(
        existing,
        environment,
        projectId,
        previousReleaseId,
        existing.revision + 1,
        session,
        nowIso,
        reason,
    );
    nextPointer.previousReleaseId = existing.releaseId;
    const candidatePointers = pointers.map((pointer, index) =>
        index === existingIndex ? nextPointer : pointer,
    );
    const previousSnapshot = state.catalogues.snapshots[environment];
    const nextCatalogueRevision =
        (isPositiveInteger(previousSnapshot?.catalogueRevision)
            ? previousSnapshot.catalogueRevision
            : 0) + 1;
    const candidateCatalogue = buildCatalogueSnapshot({
        environment,
        releaseDescriptors: state.releases.descriptors,
        pointers: candidatePointers,
        disabledEntries: state.disabledWidgets.entries,
        hostProfile,
        revision: nextCatalogueRevision,
        generatedAt: nowIso,
    });
    if (candidateCatalogue.errors.length > 0) {
        return failure(
            400,
            `Release cannot be restored: ${candidateCatalogue.errors[0]}`,
        );
    }
    pointers[existingIndex] = nextPointer;
    state.catalogues.snapshots[environment] = candidateCatalogue.snapshot;
    const auditEntry = appendAudit(state, {
        action: "rollback",
        environment,
        projectId,
        fromReleaseId: existing.releaseId,
        toReleaseId: previousReleaseId,
        failedReleaseId: failedReleaseId ?? existing.releaseId,
        revision: nextPointer.revision,
        catalogueRevision: nextCatalogueRevision,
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

export function setWidgetDisabled({
    state,
    registry,
    hostProfile,
    environment,
    widgetType,
    disabled,
    expectedCatalogueRevision,
    reason,
    session,
    nowIso,
}) {
    ensureReleaseRecords(state);
    const coreTeams = coreMaintainerTeams(registry);
    if (!hasTeamAccess(session, coreTeams)) {
        return failure(
            403,
            "Disabling or restoring a widget requires a core maintainer team.",
        );
    }
    if (typeof disabled !== "boolean") {
        return failure(400, "disabled must be a boolean.");
    }
    if (!isNonEmptyString(reason)) {
        return failure(
            400,
            "A non-empty reason is required for availability changes.",
        );
    }
    if (
        !Number.isInteger(expectedCatalogueRevision) ||
        expectedCatalogueRevision < 0
    ) {
        return failure(
            400,
            "expectedCatalogueRevision must be a non-negative integer.",
        );
    }
    const snapshot = state.catalogues.snapshots[environment];
    if (!isRecord(snapshot)) {
        return failure(
            404,
            `No catalogue snapshot exists for environment "${environment}".`,
        );
    }
    if (expectedCatalogueRevision !== snapshot.catalogueRevision) {
        return failure(
            409,
            `Catalogue revision conflict: expected ${expectedCatalogueRevision}, current revision is ${snapshot.catalogueRevision}.`,
        );
    }
    const catalogueEntry = (snapshot.entries ?? []).find(
        (entry) => entry.widgetType === widgetType,
    );
    if (!catalogueEntry) {
        return failure(
            404,
            `Widget "${widgetType}" is not active in environment "${environment}".`,
        );
    }
    const entries = state.disabledWidgets.entries;
    const existingIndex = entries.findIndex(
        (entry) =>
            entry.environment === environment &&
            entry.widgetType === widgetType,
    );
    if (disabled) {
        const record = {
            environment,
            widgetType,
            projectId: catalogueEntry.projectId,
            releaseId: catalogueEntry.releaseId,
            reason,
            disabledAt: nowIso,
            disabledBy: session?.user?.id ?? "unknown",
        };
        if (existingIndex >= 0) {
            entries[existingIndex] = record;
        } else {
            entries.push(record);
        }
    } else if (existingIndex >= 0) {
        entries.splice(existingIndex, 1);
    } else {
        return failure(
            400,
            `Widget "${widgetType}" is not disabled in environment "${environment}".`,
        );
    }
    const nextCatalogueRevision = snapshot.catalogueRevision + 1;
    const refreshed = buildCatalogueSnapshot({
        environment,
        releaseDescriptors: state.releases.descriptors,
        pointers: pointersForEnvironment(state, environment),
        disabledEntries: entries,
        hostProfile,
        revision: nextCatalogueRevision,
        generatedAt: nowIso,
    });
    if (refreshed.errors.length > 0) {
        return failure(
            400,
            `Catalogue snapshot is invalid: ${refreshed.errors[0]}`,
        );
    }
    state.catalogues.snapshots[environment] = refreshed.snapshot;
    const auditEntry = appendAudit(state, {
        action: disabled ? "disable" : "restore",
        environment,
        projectId: catalogueEntry.projectId,
        widgetType,
        releaseId: catalogueEntry.releaseId,
        reason,
        catalogueRevision: nextCatalogueRevision,
        actor: session?.user?.id ?? "unknown",
        actorTeams: teamsForSession(session).sort(),
        at: nowIso,
    });
    return {
        ok: true,
        catalogue: refreshed.snapshot,
        auditEntry,
    };
}

export function registerReleaseDescriptor({
    state,
    registry,
    inventory,
    hostProfile,
    workspaceRoot,
    descriptor,
    session,
    nowIso,
}) {
    ensureReleaseRecords(state);
    if (!isRecord(descriptor)) {
        return failure(400, "Release descriptor must be a JSON object.");
    }
    const projectId = descriptor["projectId"];
    const releaseId = descriptor["releaseId"];
    if (!isNonEmptyString(projectId) || !isNonEmptyString(releaseId)) {
        return failure(
            400,
            "Release descriptor requires projectId and releaseId.",
        );
    }
    const record = registry?.get(projectId);
    if (!record) {
        return failure(404, `Unknown project "${projectId}".`);
    }
    const allowedTeams = [
        ...(record.maintainers ?? []),
        ...(record.reviewers ?? []),
    ];
    if (!hasTeamAccess(session, allowedTeams)) {
        return failure(
            403,
            `Registering a "${projectId}" release requires a project maintainer or reviewer team.`,
        );
    }
    const errors = validateReleaseDescriptor(descriptor, {
        fileName: `${releaseId}.json`,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    });
    if (errors.length > 0) {
        return failure(400, `Release descriptor is invalid: ${errors[0]}`);
    }
    const existing = findReleaseDescriptor(
        state.releases.descriptors,
        projectId,
        releaseId,
    );
    if (existing) {
        return failure(
            409,
            existing === descriptor ||
                JSON.stringify(existing) === JSON.stringify(descriptor)
                ? `Release "${releaseId}" for project "${projectId}" already exists and is immutable.`
                : `Release "${releaseId}" for project "${projectId}" already exists with different content.`,
        );
    }
    state.releases.descriptors.push(descriptor);
    state.releases.descriptors.sort(
        (first, second) =>
            first.projectId.localeCompare(second.projectId) ||
            first.releaseId.localeCompare(second.releaseId),
    );
    appendAudit(state, {
        action: "register-release",
        environment: null,
        projectId,
        releaseId,
        actor: session?.user?.id ?? "unknown",
        actorTeams: teamsForSession(session).sort(),
        at: nowIso ?? null,
    });
    return { ok: true, descriptor };
}
