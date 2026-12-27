import assert from "node:assert/strict";
import test from "node:test";
import {
    auditEntriesFromState,
    catalogueSnapshotFor,
    disabledWidgetEntries,
    findPointerRecord,
    pointersForEnvironment,
    refreshCatalogueSnapshot,
    releaseDescriptorsFromState,
} from "./release-state-access.mjs";
import { NOW, fixtureContext } from "./release-test-helpers.mjs";

test("ensures release state records and exposes state accessors", () => {
    const state = {};
    assert.deepEqual(releaseDescriptorsFromState(state), []);
    assert.deepEqual(pointersForEnvironment(state, "development"), []);
    assert.equal(
        findPointerRecord(state, "development", "issuer-research"),
        undefined,
    );
    assert.deepEqual(disabledWidgetEntries(state), []);
    assert.equal(catalogueSnapshotFor(state, "development"), undefined);
    assert.deepEqual(auditEntriesFromState(state), []);
    assert.deepEqual(state.releases, { seeded: true, descriptors: [] });
    assert.deepEqual(state.releasePointers, {
        seeded: true,
        environments: {
            development: { environment: "development", pointers: [] },
        },
    });
    assert.deepEqual(state.catalogues, { seeded: true, snapshots: {} });
    assert.deepEqual(state.disabledWidgets, { seeded: true, entries: [] });
    assert.deepEqual(state.releaseAudit, { seeded: true, entries: [] });
    state.releasePointers.environments.preview = {
        environment: "preview",
        pointers: "bad",
    };
    assert.deepEqual(pointersForEnvironment(state, "preview"), []);
    assert.deepEqual(state.releasePointers.environments.preview.pointers, []);
});

test("refreshes catalogue snapshots without bumping and returns build errors unchanged", () => {
    const { state, context } = fixtureContext();
    assert.equal(
        catalogueSnapshotFor(state, "development").catalogueRevision,
        1,
    );
    const refreshed = refreshCatalogueSnapshot(state, "development", {
        hostProfile: context.hostProfile,
        generatedAt: "2026-12-25T13:00:00.000Z",
        bump: false,
    });
    assert.deepEqual(refreshed.errors, []);
    assert.equal(refreshed.snapshot.catalogueRevision, 1);
    assert.equal(refreshed.snapshot.generatedAt, "2026-12-25T13:00:00.000Z");
    const bumped = refreshCatalogueSnapshot(state, "development", {
        hostProfile: context.hostProfile,
        generatedAt: NOW,
    });
    assert.equal(bumped.snapshot.catalogueRevision, 2);

    const brokenState = structuredClone(state);
    brokenState.releasePointers.environments.development.pointers.push({
        projectId: "missing-project",
        releaseId: "missing-release",
    });
    const previousSnapshot = catalogueSnapshotFor(brokenState, "development");
    const failed = refreshCatalogueSnapshot(brokenState, "development", {
        hostProfile: context.hostProfile,
        generatedAt: NOW,
        bump: false,
    });
    assert.deepEqual(failed.errors, [
        'Project "missing-project" points at missing release "missing-release" in environment "development".',
    ]);
    assert.equal(failed.snapshot, previousSnapshot);
    assert.equal(
        catalogueSnapshotFor(brokenState, "development"),
        previousSnapshot,
    );
});
