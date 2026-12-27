import { DateService } from "../../date-service.mjs";
import {
    loadReleaseConfigurationOrThrow,
    toSeedPointerEnvironments,
} from "../../releases/records/release-fixtures.mjs";
import { buildCatalogueSnapshot } from "../../releases/records/catalogue.mjs";

export function createSeedReleaseRecords() {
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

export function buildSeedCatalogues({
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
    const records = createSeedReleaseRecords();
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
