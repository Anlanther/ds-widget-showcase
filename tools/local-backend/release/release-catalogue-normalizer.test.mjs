import assert from "node:assert/strict";
import test from "node:test";
import { normalizeStoredCatalogues } from "./release-catalogue-normalizer.mjs";
import { createSeedReleaseRecords } from "./release-seed-state.mjs";

const NOW = "2026-12-25T00:00:00.000Z";

function normalize(overrides) {
    const records = createSeedReleaseRecords();
    return normalizeStoredCatalogues({
        value: undefined,
        releases: records.releases,
        releasePointers: records.releasePointers,
        disabledWidgets: records.disabledWidgets,
        seedCatalogues: { seeded: true, snapshots: {} },
        hostProfile: records.configuration.hostProfile,
        nowIso: NOW,
        ...overrides,
    });
}

test("catalogue normalization builds a revision-one snapshot for every pointer environment", () => {
    const result = normalize({ value: undefined });
    assert.equal(result.changed, true);
    const environments = Object.keys(result.record.snapshots).sort();
    assert.deepEqual(environments, ["development", "preview"]);
    for (const environment of environments) {
        const snapshot = result.record.snapshots[environment];
        assert.equal(snapshot.environment, environment);
        assert.equal(snapshot.catalogueRevision, 1);
        assert.equal(snapshot.generatedAt, NOW);
    }
});

test("catalogue normalization preserves consistent stored revisions and timestamps", () => {
    const first = normalize({ value: undefined });
    const snapshots = Object.fromEntries(
        Object.entries(first.record.snapshots).map(
            ([environment, snapshot]) => [
                environment,
                {
                    ...snapshot,
                    catalogueRevision: 4,
                    generatedAt: "2026-12-24T00:00:00.000Z",
                },
            ],
        ),
    );
    const result = normalize({ value: { seeded: true, snapshots } });
    assert.equal(result.changed, false);
    assert.deepEqual(result.record, { seeded: true, snapshots });
});

test("catalogue normalization rebuilds stale snapshots with stored revision and timestamp", () => {
    const first = normalize({ value: undefined });
    const stored = {
        ...first.record.snapshots.development,
        catalogueRevision: 4,
        generatedAt: "2026-12-24T00:00:00.000Z",
        entries: [],
    };
    const result = normalize({
        value: {
            seeded: true,
            snapshots: {
                ...first.record.snapshots,
                development: stored,
            },
        },
    });
    assert.equal(result.changed, true);
    const snapshot = result.record.snapshots.development;
    assert.equal(snapshot.catalogueRevision, 4);
    assert.equal(snapshot.generatedAt, "2026-12-24T00:00:00.000Z");
    assert.deepEqual(
        snapshot.entries,
        first.record.snapshots.development.entries,
    );
});

test("catalogue normalization defaults invalid stored revisions to one", () => {
    const first = normalize({ value: undefined });
    const stored = {
        ...first.record.snapshots.development,
        catalogueRevision: 0,
        generatedAt: "2026-12-24T00:00:00.000Z",
    };
    const result = normalize({
        value: {
            seeded: true,
            snapshots: {
                ...first.record.snapshots,
                development: stored,
            },
        },
    });
    assert.equal(result.changed, true);
    assert.equal(result.record.snapshots.development.catalogueRevision, 1);
});
