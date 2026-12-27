import { isPositiveInteger, isRecord } from "../../shared/validation/validation.mjs";
import { buildCatalogueSnapshot } from "../records/catalogue.mjs";

export function ensureReleaseRecords(state) {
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

export function appendAudit(state, entry) {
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
