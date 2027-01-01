import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { failure } from "../../shared/results/results.mjs";
import {
    findReleaseDescriptor,
    validateReleaseDescriptor,
} from "../release-validation.mjs";
import {
    appendAudit,
    buildCatalogueCandidate,
    coreMaintainerTeams,
    ensureReleaseRecords,
    hasTeamAccess,
    pointersForEnvironment,
    teamsForSession,
} from "./release-state-access.mjs";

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
    if (!hasTeamAccess(session, coreMaintainerTeams(registry))) {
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
    const candidate = buildCatalogueCandidate({
        state,
        environment,
        pointers: pointersForEnvironment(state, environment),
        disabledEntries: entries,
        hostProfile,
        nowIso,
        revision: snapshot.catalogueRevision + 1,
    });
    if (candidate.errors.length > 0) {
        return failure(
            400,
            `Catalogue snapshot is invalid: ${candidate.errors[0]}`,
        );
    }
    state.catalogues.snapshots[environment] = candidate.snapshot;
    const auditEntry = appendAudit(state, {
        action: disabled ? "disable" : "restore",
        environment,
        projectId: catalogueEntry.projectId,
        widgetType,
        releaseId: catalogueEntry.releaseId,
        reason,
        catalogueRevision: candidate.revision,
        actor: session?.user?.id ?? "unknown",
        actorTeams: teamsForSession(session).sort(),
        at: nowIso,
    });
    return {
        ok: true,
        catalogue: candidate.snapshot,
        auditEntry,
    };
}
