import { buildCatalogueSnapshot } from "../../releases/records/catalogue.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export function normalizeStoredCatalogues({
    value,
    releases,
    releasePointers,
    disabledWidgets,
    seedCatalogues,
    hostProfile,
    nowIso,
}) {
    const generatedAt = nowIso;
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
