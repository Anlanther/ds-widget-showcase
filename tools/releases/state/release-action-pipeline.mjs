import {
    isNonEmptyString,
    isPositiveInteger,
} from "../../shared/validation/validation.mjs";
import { buildCatalogueSnapshot } from "../records/catalogue.mjs";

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

function nextCatalogueRevision(state, environment) {
    const previous = state.catalogues.snapshots[environment];
    return (
        (isPositiveInteger(previous?.catalogueRevision)
            ? previous.catalogueRevision
            : 0) + 1
    );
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

export function candidatePointers(pointers, existingIndex, nextPointer) {
    return existingIndex >= 0
        ? pointers.map((pointer, index) =>
              index === existingIndex ? nextPointer : pointer,
          )
        : [...pointers, nextPointer];
}

export function commitPointer(
    pointers,
    existingIndex,
    nextPointer,
    { sort = false } = {},
) {
    if (existingIndex >= 0) {
        pointers[existingIndex] = nextPointer;
    } else {
        pointers.push(nextPointer);
    }
    if (sort) {
        pointers.sort((first, second) =>
            first.projectId.localeCompare(second.projectId),
        );
    }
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
    const nextRevision = revision ?? nextCatalogueRevision(state, environment);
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
