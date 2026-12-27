import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export function normalizeStoredReleases(value, seed) {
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

export function normalizeStoredPointers(value, seed) {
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

export function normalizeStoredEntries(value) {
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

export function normalizeStoredAudit(value) {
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
