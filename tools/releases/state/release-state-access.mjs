import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { buildCatalogueSnapshot } from "../records/catalogue.mjs";

const RECORD_RULES = [
    [
        "releases",
        (value) => isRecord(value) && Array.isArray(value["descriptors"]),
        () => ({ seeded: true, descriptors: [] }),
    ],
    [
        "releasePointers",
        (value) => isRecord(value) && isRecord(value["environments"]),
        () => ({ seeded: true, environments: {} }),
    ],
    [
        "catalogues",
        (value) => isRecord(value) && isRecord(value["snapshots"]),
        () => ({ seeded: true, snapshots: {} }),
    ],
    [
        "disabledWidgets",
        (value) => isRecord(value) && Array.isArray(value["entries"]),
        () => ({ seeded: true, entries: [] }),
    ],
    [
        "releaseAudit",
        (value) => isRecord(value) && Array.isArray(value["entries"]),
        () => ({ seeded: true, entries: [] }),
    ],
];

export function ensureReleaseRecords(state) {
    for (const [key, isValid, create] of RECORD_RULES) {
        if (!isValid(state[key])) {
            state[key] = create();
        }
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

export function appendAudit(state, entry) {
    ensureReleaseRecords(state).releaseAudit.entries.push(entry);
    return entry;
}

export function teamsForSession(session) {
    return Array.isArray(session?.teams)
        ? session.teams.filter(isNonEmptyString)
        : [];
}

export function hasTeamAccess(session, allowedTeams) {
    const sessionTeams = new Set(teamsForSession(session));
    return (allowedTeams ?? []).some((team) => sessionTeams.has(team));
}

export function approverTeams(record, environment) {
    return record?.releaseApprovers?.[environment] ?? [];
}

export function coreMaintainerTeams(registry) {
    for (const record of registry?.values?.() ?? []) {
        if (record.domainId === "core") {
            return record.maintainers ?? [];
        }
    }
    return ["team-core"];
}

export function buildPointerCandidate({
    pointer,
    environment,
    projectId,
    releaseId,
    revision,
    session,
    nowIso,
    reason,
}) {
    const next = {
        environment,
        projectId,
        releaseId,
        revision,
        previousReleaseId: pointer?.releaseId ?? null,
        updatedAt: nowIso,
        updatedBy: session?.user?.id ?? "unknown",
        approvedBy: teamsForSession(session).sort(),
    };
    if (isNonEmptyString(reason)) {
        next.reason = reason;
    }
    return next;
}

export function withPointerCandidate(
    pointers,
    existingIndex,
    nextPointer,
    { sort = false } = {},
) {
    const next =
        existingIndex >= 0
            ? pointers.map((pointer, index) =>
                  index === existingIndex ? nextPointer : pointer,
              )
            : [...pointers, nextPointer];
    if (sort) {
        next.sort((first, second) =>
            first.projectId.localeCompare(second.projectId),
        );
    }
    return next;
}

export function buildCatalogueCandidate({
    state,
    environment,
    pointers,
    disabledEntries,
    hostProfile,
    nowIso,
    revision,
}) {
    const previous = state.catalogues.snapshots[environment];
    const nextRevision =
        revision ??
        (isPositiveInteger(previous?.catalogueRevision)
            ? previous.catalogueRevision
            : 0) + 1;
    const { snapshot, errors } = buildCatalogueSnapshot({
        environment,
        releaseDescriptors: state.releases.descriptors,
        pointers,
        disabledEntries: disabledEntries ?? state.disabledWidgets.entries,
        hostProfile,
        revision: nextRevision,
        generatedAt: nowIso,
    });
    return { snapshot, errors, revision: nextRevision };
}

export function applyPointerTransition({
    state,
    environment,
    pointers,
    existingIndex,
    nextPointer,
    hostProfile,
    nowIso,
    sort = false,
    errorPrefix,
}) {
    const pointerCandidates = withPointerCandidate(
        pointers,
        existingIndex,
        nextPointer,
        { sort },
    );
    const candidate = buildCatalogueCandidate({
        state,
        environment,
        pointers: pointerCandidates,
        hostProfile,
        nowIso,
    });
    if (candidate.errors.length > 0) {
        return {
            ok: false,
            status: 400,
            error: `${errorPrefix}${candidate.errors[0]}`,
        };
    }
    state.releasePointers.environments[environment].pointers =
        pointerCandidates;
    state.catalogues.snapshots[environment] = candidate.snapshot;
    return {
        ok: true,
        catalogue: candidate.snapshot,
        revision: candidate.revision,
    };
}
