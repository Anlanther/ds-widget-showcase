import assert from "node:assert/strict";
import test from "node:test";
import {
    normalizeStoredAudit,
    normalizeStoredEntries,
    normalizeStoredPointers,
    normalizeStoredReleases,
} from "./release-record-normalizers.mjs";

const SEED_RELEASES = {
    seeded: true,
    descriptors: [{ releaseId: "seed" }],
};
const SEED_POINTERS = { seeded: true, environments: {} };

test("release descriptors keep valid entries and drop invalid ones", () => {
    const descriptor = {
        schemaVersion: 1,
        projectId: "project",
        releaseId: "release",
        widgets: [],
    };
    const result = normalizeStoredReleases(
        {
            seeded: true,
            descriptors: [
                { schemaVersion: 1, projectId: "missing" },
                { ...descriptor, schemaVersion: 2 },
                descriptor,
            ],
        },
        SEED_RELEASES,
    );
    assert.deepEqual(result, {
        record: { seeded: true, descriptors: [descriptor] },
        changed: true,
    });
});

test("release descriptors keep valid entries without flagging changes", () => {
    const descriptor = {
        schemaVersion: 1,
        projectId: "project",
        releaseId: "release",
        widgets: [],
    };
    const result = normalizeStoredReleases(
        { seeded: true, descriptors: [descriptor] },
        SEED_RELEASES,
    );
    assert.equal(result.changed, false);
    assert.deepEqual(result.record.descriptors, [descriptor]);
});

test("release descriptors fall back to seed for invalid or empty records", () => {
    for (const value of [
        undefined,
        { seeded: false, descriptors: [] },
        { seeded: true, descriptors: [] },
        { seeded: true, descriptors: [{ schemaVersion: 1 }] },
    ]) {
        assert.deepEqual(normalizeStoredReleases(value, SEED_RELEASES), {
            record: SEED_RELEASES,
            changed: true,
        });
    }
});

test("stored pointers normalize previous releases and drop invalid pointers", () => {
    const result = normalizeStoredPointers(
        {
            seeded: true,
            environments: {
                development: {
                    pointers: [
                        { projectId: "project", releaseId: "old", revision: 0 },
                        {
                            projectId: "project",
                            releaseId: "current",
                            revision: 3,
                            previousReleaseId: "old",
                        },
                        {
                            projectId: "project",
                            releaseId: "first",
                            revision: 1,
                        },
                    ],
                },
            },
        },
        SEED_POINTERS,
    );
    assert.equal(result.changed, true);
    assert.deepEqual(result.record, {
        seeded: true,
        environments: {
            development: {
                environment: "development",
                pointers: [
                    {
                        projectId: "project",
                        releaseId: "current",
                        revision: 3,
                        environment: "development",
                        previousReleaseId: "old",
                    },
                    {
                        projectId: "project",
                        releaseId: "first",
                        revision: 1,
                        environment: "development",
                        previousReleaseId: null,
                    },
                ],
            },
        },
    });
});

test("stored pointers keep valid environments without flagging changes", () => {
    const result = normalizeStoredPointers(
        {
            seeded: true,
            environments: {
                development: {
                    pointers: [
                        {
                            projectId: "project",
                            releaseId: "current",
                            revision: 1,
                            previousReleaseId: null,
                        },
                    ],
                },
            },
        },
        SEED_POINTERS,
    );
    assert.equal(result.changed, false);
});

test("stored pointers fall back to seed when environments are missing", () => {
    for (const value of [
        undefined,
        { seeded: true, environments: {} },
        { seeded: true, environments: { development: { pointers: "bad" } } },
    ]) {
        assert.deepEqual(normalizeStoredPointers(value, SEED_POINTERS), {
            record: SEED_POINTERS,
            changed: true,
        });
    }
});

test("disabled widget entries drop invalid records", () => {
    const result = normalizeStoredEntries({
        seeded: true,
        entries: [
            { environment: "development", widgetType: "alpha" },
            { environment: "development" },
        ],
    });
    assert.equal(result.changed, true);
    assert.deepEqual(result.record.entries, [
        { environment: "development", widgetType: "alpha" },
    ]);
});

test("disabled widget entries keep valid records without flagging changes", () => {
    const result = normalizeStoredEntries({
        seeded: true,
        entries: [{ environment: "development", widgetType: "alpha" }],
    });
    assert.equal(result.changed, false);
});

test("disabled widget entries fall back for invalid records", () => {
    for (const value of [
        undefined,
        { seeded: false, entries: [] },
        { seeded: true },
    ]) {
        assert.deepEqual(normalizeStoredEntries(value), {
            record: { seeded: true, entries: [] },
            changed: true,
        });
    }
});

test("release audit preserves entries without per-entry validation", () => {
    const entries = [{ action: "disable" }, { invalid: true }];
    const result = normalizeStoredAudit({ seeded: true, entries });
    assert.equal(result.changed, false);
    assert.deepEqual(result.record.entries, entries);
});

test("release audit falls back for invalid records", () => {
    for (const value of [
        undefined,
        { seeded: false, entries: [] },
        { seeded: true },
    ]) {
        assert.deepEqual(normalizeStoredAudit(value), {
            record: { seeded: true, entries: [] },
            changed: true,
        });
    }
});
