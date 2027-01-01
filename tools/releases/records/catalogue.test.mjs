import assert from "node:assert/strict";
import test from "node:test";
import { buildEffectiveAccess } from "../../local-backend/auth/access-rules.mjs";
import {
    buildCatalogueSnapshot,
    filterCatalogueForSession,
} from "./catalogue.mjs";
import { NOW, fixtureContext } from "../state/release-test-helpers.mjs";

test("catalogue entries carry capability grouping from the widget inventory", () => {
    const { state } = fixtureContext();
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
});

test("catalogue entries copy frame presentation config from release entries", () => {
    const { state, context } = fixtureContext();
    const descriptor = structuredClone(state.releases.descriptors[0]);
    const widget = descriptor.widgets.find(
        (candidate) => candidate.widgetType === "credit-ratings",
    );
    widget.frame = {
        hideHeader: true,
        transparentBackground: true,
    };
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
    const entry = snapshot.entries.find(
        (candidate) => candidate.widgetType === "credit-ratings",
    );
    assert.deepEqual(entry.metadata.frame, {
        hideHeader: true,
        transparentBackground: true,
    });
});

test("deployed catalogue access filtering hides restricted widgets from a restricted group", () => {
    const { state, context } = fixtureContext();
    const apps = [
        {
            id: "core-dashboard",
            workspaces: [
                {
                    key: "typical-dashboard",
                    widgetTypes: ["core-grid", "core-chart"],
                },
            ],
        },
    ];
    const snapshot = buildCatalogueSnapshot({
        environment: "development",
        releaseDescriptors: state.releases.descriptors,
        pointers: state.releasePointers.environments.development.pointers,
        disabledEntries: [],
        hostProfile: context.hostProfile,
        revision: 1,
        generatedAt: NOW,
    }).snapshot;
    const policyState = {
        policies: [
            {
                id: "widget:credit-ratings",
                resource: { kind: "widget", widgetType: "credit-ratings" },
                rules: [{ level: "hidden", groups: ["restricted"] }],
            },
            {
                id: "widget:portfolio-exposure",
                resource: {
                    kind: "widget",
                    widgetType: "portfolio-exposure",
                },
                rules: [{ level: "hidden", groups: ["restricted"] }],
            },
        ],
    };
    const restrictedSession = {
        access: buildEffectiveAccess(["restricted"], policyState),
    };
    const unrestrictedSession = {
        access: buildEffectiveAccess(["unrestricted"], policyState),
    };
    const restrictedEntries = filterCatalogueForSession(snapshot, {
        apps,
        session: restrictedSession,
    }).entries.map((entry) => entry.widgetType);
    assert.ok(restrictedEntries.includes("security-search"));
    assert.equal(restrictedEntries.includes("credit-ratings"), false);
    assert.equal(restrictedEntries.includes("portfolio-exposure"), false);

    const unrestrictedEntries = filterCatalogueForSession(snapshot, {
        apps,
        session: unrestrictedSession,
    }).entries.map((entry) => entry.widgetType);
    assert.ok(unrestrictedEntries.includes("security-search"));
    assert.ok(unrestrictedEntries.includes("credit-ratings"));
    assert.ok(unrestrictedEntries.includes("portfolio-exposure"));
});
