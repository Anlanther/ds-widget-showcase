import assert from "node:assert/strict";
import test from "node:test";
import {
    auditEntriesFromState,
    catalogueSnapshotFor,
    disabledWidgetEntries,
    findPointerRecord,
    pointersForEnvironment,
    releaseDescriptorsFromState,
} from "./release-state-access.mjs";

test("ensures release state records and exposes state accessors", () => {
    const state = {};
    assert.deepEqual(releaseDescriptorsFromState(state), []);
    assert.deepEqual(pointersForEnvironment(state, "development"), []);
    assert.equal(
        findPointerRecord(state, "development", "showcase-examples"),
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
