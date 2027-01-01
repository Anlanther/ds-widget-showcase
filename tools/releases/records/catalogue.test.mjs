import assert from "node:assert/strict";
import test from "node:test";
import { buildCatalogueSnapshot } from "./catalogue.mjs";
import { NOW, fixtureContext } from "../state/release-test-helpers.mjs";

test("catalogue entries carry grouping and frame config from release entries", () => {
    const { state, context } = fixtureContext();
    const entry = state.catalogues.snapshots.development.entries.find(
        (candidate) => candidate.widgetType === "security-search",
    );
    assert.ok(entry);
    assert.equal(entry.domainId, "investment-research");
    assert.equal(entry.widgetGroupId, "issuer-research");
    assert.equal(entry.widgetGroupName, "Issuer research");
    assert.equal(entry.metadata.widgetGroupId, undefined);
    assert.deepEqual(entry.metadata.frame, {
        hideHeader: false,
        transparentBackground: false,
    });
    const descriptor = structuredClone(state.releases.descriptors[0]);
    const widget = descriptor.widgets.find(
        (candidate) => candidate.widgetType === "credit-ratings",
    );
    widget.frame = { hideHeader: true, transparentBackground: true };
    const { snapshot, errors } = buildCatalogueSnapshot({
        environment: "preview",
        releaseDescriptors: [descriptor],
        pointers: [
            {
                projectId: descriptor.projectId,
                releaseId: descriptor.releaseId,
            },
        ],
        disabledEntries: [],
        hostProfile: context.hostProfile,
        revision: 1,
        generatedAt: NOW,
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(
        snapshot.entries.find(
            (candidate) => candidate.widgetType === "credit-ratings",
        ).metadata.frame,
        { hideHeader: true, transparentBackground: true },
    );
});

test("catalogue building reports missing releases", () => {
    const { state, context } = fixtureContext();
    const { snapshot, errors } = buildCatalogueSnapshot({
        environment: "development",
        releaseDescriptors: state.releases.descriptors,
        pointers: [
            { projectId: "missing-project", releaseId: "missing-release" },
        ],
        disabledEntries: [],
        hostProfile: context.hostProfile,
        revision: 1,
        generatedAt: NOW,
    });
    assert.deepEqual(errors, [
        'Project "missing-project" points at missing release "missing-release" in environment "development".',
    ]);
    assert.equal(snapshot.catalogueRevision, 1);
});
