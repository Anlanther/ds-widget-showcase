import assert from "node:assert/strict";
import test from "node:test";
import {
    createSeedReleaseState,
    resetReleaseState,
} from "./seed-state.mjs";
import { normalizeReleaseState } from "./state-normalization.mjs";

test("seed release state loads fixtures and snapshots every pointer environment", () => {
    const state = createSeedReleaseState();
    assert.equal(state.releases.seeded, true);
    assert.ok(state.releases.descriptors.length > 0);
    assert.equal(state.releasePointers.seeded, true);
    const environments = Object.keys(state.releasePointers.environments).sort();
    assert.deepEqual(environments, ["development", "preview"]);
    for (const environment of environments) {
        const record = state.releasePointers.environments[environment];
        assert.equal(record.environment, environment);
        assert.ok(record.pointers.length > 0);
        for (const pointer of record.pointers) {
            assert.equal(pointer.environment, environment);
            assert.ok(
                pointer.previousReleaseId === null ||
                    typeof pointer.previousReleaseId === "string",
            );
        }
        const snapshot = state.catalogues.snapshots[environment];
        assert.equal(snapshot.environment, environment);
        assert.equal(snapshot.catalogueRevision, 1);
        assert.equal(typeof snapshot.generatedAt, "string");
    }
    assert.equal(state.catalogues.seeded, true);
    assert.deepEqual(state.disabledWidgets, { seeded: true, entries: [] });
    assert.deepEqual(state.releaseAudit, { seeded: true, entries: [] });
});

test("reset release state replaces only release records", () => {
    const state = { catalog: { seeded: true, apps: [] }, users: {} };
    const result = resetReleaseState(state);
    assert.equal(result, state);
    assert.deepEqual(state.catalog, { seeded: true, apps: [] });
    assert.deepEqual(state.users, {});
    assert.equal(state.releases.seeded, true);
    assert.equal(state.releasePointers.seeded, true);
    assert.equal(state.catalogues.seeded, true);
    assert.deepEqual(state.disabledWidgets, { seeded: true, entries: [] });
    assert.deepEqual(state.releaseAudit, { seeded: true, entries: [] });
});

test("normalizing seeded release state reports no changes", () => {
    const seed = createSeedReleaseState();
    const normalized = normalizeReleaseState(seed);
    assert.equal(normalized.changed, false);
    assert.deepEqual(normalized.records.releases, seed.releases);
    assert.deepEqual(normalized.records.releasePointers, seed.releasePointers);
    assert.deepEqual(normalized.records.disabledWidgets, seed.disabledWidgets);
    assert.deepEqual(normalized.records.releaseAudit, seed.releaseAudit);
    assert.deepEqual(normalized.records.catalogues, seed.catalogues);
});

test("normalizing missing release state falls back to seed records", () => {
    const normalized = normalizeReleaseState(undefined);
    assert.equal(normalized.changed, true);
    assert.equal(normalized.records.releases.seeded, true);
    assert.ok(normalized.records.releases.descriptors.length > 0);
    assert.equal(normalized.records.releasePointers.seeded, true);
    assert.equal(normalized.records.catalogues.seeded, true);
    assert.deepEqual(normalized.records.disabledWidgets, {
        seeded: true,
        entries: [],
    });
    assert.deepEqual(normalized.records.releaseAudit, {
        seeded: true,
        entries: [],
    });
});

test("normalizing stored release records drops invalid entries", () => {
    const seed = createSeedReleaseState();
    const descriptor = seed.releases.descriptors[0];
    const environment = Object.keys(seed.releasePointers.environments)[0];
    const normalized = normalizeReleaseState({
        releases: {
            seeded: true,
            descriptors: [{ schemaVersion: 1, projectId: "broken" }, descriptor],
        },
        releasePointers: {
            seeded: true,
            environments: {
                [environment]: {
                    environment,
                    pointers: [
                        { projectId: "demo", releaseId: "r1", revision: 0 },
                        {
                            projectId: descriptor.projectId,
                            releaseId: descriptor.releaseId,
                            revision: 2,
                            previousReleaseId: "prior",
                        },
                    ],
                },
            },
        },
        disabledWidgets: {
            seeded: true,
            entries: [{ environment, widgetType: "kept" }, { environment }],
        },
        releaseAudit: {
            seeded: true,
            entries: [{ action: "disable" }],
        },
        catalogues: seed.catalogues,
    });
    assert.equal(normalized.changed, true);
    assert.deepEqual(normalized.records.releases, {
        seeded: true,
        descriptors: [descriptor],
    });
    assert.deepEqual(normalized.records.releasePointers, {
        seeded: true,
        environments: {
            [environment]: {
                environment,
                pointers: [
                    {
                        projectId: descriptor.projectId,
                        releaseId: descriptor.releaseId,
                        revision: 2,
                        previousReleaseId: "prior",
                        environment,
                    },
                ],
            },
        },
    });
    assert.deepEqual(normalized.records.disabledWidgets, {
        seeded: true,
        entries: [{ environment, widgetType: "kept" }],
    });
    assert.deepEqual(normalized.records.releaseAudit, {
        seeded: true,
        entries: [{ action: "disable" }],
    });
});

test("normalizing invalid stored release records falls back to seed records", () => {
    const seed = createSeedReleaseState();
    const normalized = normalizeReleaseState({
        releases: { seeded: true, descriptors: [{ schemaVersion: 1 }] },
        releasePointers: { seeded: true, environments: {} },
        disabledWidgets: { seeded: false, entries: [] },
        releaseAudit: { seeded: true },
    });
    assert.equal(normalized.changed, true);
    assert.deepEqual(normalized.records.releases, seed.releases);
    assert.deepEqual(normalized.records.releasePointers, seed.releasePointers);
    assert.deepEqual(normalized.records.disabledWidgets, {
        seeded: true,
        entries: [],
    });
    assert.deepEqual(normalized.records.releaseAudit, {
        seeded: true,
        entries: [],
    });
});

test("normalizing stored catalogues preserves revision and generated timestamp", () => {
    const seed = createSeedReleaseState();
    const environment = Object.keys(seed.catalogues.snapshots)[0];
    const stored = seed.catalogues.snapshots[environment];
    const normalized = normalizeReleaseState({
        ...seed,
        catalogues: {
            seeded: true,
            snapshots: {
                [environment]: {
                    ...stored,
                    catalogueRevision: 7,
                    generatedAt: "2026-12-25T00:00:00.000Z",
                },
            },
        },
    });
    assert.equal(normalized.changed, true);
    const snapshot = normalized.records.catalogues.snapshots[environment];
    assert.equal(snapshot.catalogueRevision, 7);
    assert.equal(snapshot.generatedAt, "2026-12-25T00:00:00.000Z");
});
