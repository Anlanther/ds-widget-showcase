import { DateService } from "../date-service.mjs";
import {
    loadReleaseConfigurationOrThrow,
    toSeedPointerEnvironments,
} from "../releases/release-fixtures.mjs";
import { buildCatalogueSnapshot } from "../releases/catalogue.mjs";
import { loadHostProfile } from "../releases/host-profile.mjs";
import { isNonEmptyString, isRecord } from "../shared/validation.mjs";

function createSeedRecords() {
    const configuration = loadReleaseConfigurationOrThrow();
    const releases = {
        seeded: true,
        descriptors: configuration.releases,
    };
    const releasePointers = {
        seeded: true,
        environments: toSeedPointerEnvironments(
            configuration.pointersByEnvironment,
        ),
    };
    const disabledWidgets = { seeded: true, entries: [] };
    const releaseAudit = { seeded: true, entries: [] };
    return {
        configuration,
        releases,
        releasePointers,
        disabledWidgets,
        releaseAudit,
    };
}

function buildSeedCatalogues({
    configuration,
    releases,
    releasePointers,
    disabledWidgets,
}) {
    const generatedAt = DateService.nowISO();
    const snapshots = {};
    for (const [environment, record] of Object.entries(
        releasePointers.environments,
    )) {
        const { snapshot, errors } = buildCatalogueSnapshot({
            environment,
            releaseDescriptors: releases.descriptors,
            pointers: record.pointers,
            disabledEntries: disabledWidgets.entries,
            hostProfile: configuration.hostProfile,
            revision: 1,
            generatedAt,
        });
        if (errors.length > 0) {
            throw new Error(
                `Seeded catalogue snapshot for "${environment}" is invalid:\n- ${errors.join("\n- ")}`,
            );
        }
        snapshots[environment] = snapshot;
    }
    return { seeded: true, snapshots };
}

export function createSeedReleaseState() {
    const records = createSeedRecords();
    return {
        releases: records.releases,
        releasePointers: records.releasePointers,
        catalogues: buildSeedCatalogues(records),
        disabledWidgets: records.disabledWidgets,
        releaseAudit: records.releaseAudit,
    };
}

export function resetReleaseState(state) {
    const fresh = createSeedReleaseState();
    state.releases = fresh.releases;
    state.releasePointers = fresh.releasePointers;
    state.catalogues = fresh.catalogues;
    state.disabledWidgets = fresh.disabledWidgets;
    state.releaseAudit = fresh.releaseAudit;
    return state;
}

function normalizeStoredReleases(value, seed) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !Array.isArray(value["descriptors"]) ||
        value["descriptors"].length === 0
    ) {
        return { record: seed, changed: true };
    }
    const descriptors = [];
    let changed = false;
    for (const descriptor of value["descriptors"]) {
        if (
            !isRecord(descriptor) ||
            descriptor["schemaVersion"] !== 1 ||
            !isNonEmptyString(descriptor["projectId"]) ||
            !isNonEmptyString(descriptor["releaseId"]) ||
            !Array.isArray(descriptor["widgets"])
        ) {
            changed = true;
            continue;
        }
        descriptors.push(descriptor);
    }
    if (descriptors.length === 0) {
        return { record: seed, changed: true };
    }
    return { record: { seeded: true, descriptors }, changed };
}

function normalizeStoredPointers(value, seed) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !isRecord(value["environments"])
    ) {
        return { record: seed, changed: true };
    }
    const environments = {};
    let changed = false;
    for (const [environment, record] of Object.entries(value["environments"])) {
        if (
            !isRecord(record) ||
            !isNonEmptyString(environment) ||
            !Array.isArray(record["pointers"])
        ) {
            changed = true;
            continue;
        }
        const pointers = [];
        for (const pointer of record["pointers"]) {
            if (
                !isRecord(pointer) ||
                !isNonEmptyString(pointer["projectId"]) ||
                !isNonEmptyString(pointer["releaseId"]) ||
                !Number.isInteger(pointer["revision"]) ||
                pointer["revision"] < 1
            ) {
                changed = true;
                continue;
            }
            pointers.push({
                ...pointer,
                environment,
                previousReleaseId: isNonEmptyString(
                    pointer["previousReleaseId"],
                )
                    ? pointer["previousReleaseId"]
                    : null,
            });
        }
        environments[environment] = { environment, pointers };
    }
    if (Object.keys(environments).length === 0) {
        return { record: seed, changed: true };
    }
    return { record: { seeded: true, environments }, changed };
}

function normalizeStoredEntries(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !Array.isArray(value["entries"])
    ) {
        return { record: { seeded: true, entries: [] }, changed: true };
    }
    const entries = value["entries"].filter(
        (entry) =>
            isRecord(entry) &&
            isNonEmptyString(entry["environment"]) &&
            isNonEmptyString(entry["widgetType"]),
    );
    return {
        record: { seeded: true, entries },
        changed: entries.length !== value["entries"].length,
    };
}

function normalizeStoredAudit(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !Array.isArray(value["entries"])
    ) {
        return { record: { seeded: true, entries: [] }, changed: true };
    }
    return {
        record: { seeded: true, entries: value["entries"] },
        changed: false,
    };
}

function normalizeStoredCatalogues({
    value,
    releases,
    releasePointers,
    disabledWidgets,
    seedCatalogues,
    hostProfile,
}) {
    const generatedAt = DateService.nowISO();
    const snapshots = {};
    let changed = false;
    const storedSnapshots =
        isRecord(value) &&
        value["seeded"] === true &&
        isRecord(value["snapshots"])
            ? value["snapshots"]
            : {};
    for (const [environment, record] of Object.entries(
        releasePointers.environments,
    )) {
        const stored = storedSnapshots[environment];
        const revision =
            isRecord(stored) &&
            Number.isInteger(stored["catalogueRevision"]) &&
            stored["catalogueRevision"] >= 1
                ? stored["catalogueRevision"]
                : 1;
        const { snapshot, errors } = buildCatalogueSnapshot({
            environment,
            releaseDescriptors: releases.descriptors,
            pointers: record.pointers,
            disabledEntries: disabledWidgets.entries,
            hostProfile,
            revision,
            generatedAt:
                isRecord(stored) && isNonEmptyString(stored["generatedAt"])
                    ? stored["generatedAt"]
                    : generatedAt,
        });
        if (errors.length > 0) {
            return { record: seedCatalogues, changed: true };
        }
        snapshots[environment] = snapshot;
        if (JSON.stringify(snapshot) !== JSON.stringify(stored)) {
            changed = true;
        }
    }
    return { record: { seeded: true, snapshots }, changed };
}

export function normalizeReleaseState(value) {
    const seed = createSeedRecords();
    const releasesResult = normalizeStoredReleases(
        isRecord(value) ? value["releases"] : undefined,
        seed.releases,
    );
    const pointersResult = normalizeStoredPointers(
        isRecord(value) ? value["releasePointers"] : undefined,
        seed.releasePointers,
    );
    const disabledResult = normalizeStoredEntries(
        isRecord(value) ? value["disabledWidgets"] : undefined,
    );
    const auditResult = normalizeStoredAudit(
        isRecord(value) ? value["releaseAudit"] : undefined,
    );
    let hostProfile;
    try {
        hostProfile = loadHostProfile();
    } catch {
        hostProfile = seed.configuration.hostProfile;
    }
    const seedCatalogues = buildSeedCatalogues({
        configuration: seed.configuration,
        releases: releasesResult.record,
        releasePointers: pointersResult.record,
        disabledWidgets: disabledResult.record,
    });
    const cataloguesResult = normalizeStoredCatalogues({
        value: isRecord(value) ? value["catalogues"] : undefined,
        releases: releasesResult.record,
        releasePointers: pointersResult.record,
        disabledWidgets: disabledResult.record,
        seedCatalogues,
        hostProfile,
    });
    const changed =
        releasesResult.changed ||
        pointersResult.changed ||
        disabledResult.changed ||
        auditResult.changed ||
        cataloguesResult.changed;
    return {
        records: {
            releases: releasesResult.record,
            releasePointers: pointersResult.record,
            catalogues: cataloguesResult.record,
            disabledWidgets: disabledResult.record,
            releaseAudit: auditResult.record,
        },
        changed,
    };
}
