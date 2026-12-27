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

test("deployed catalogue access filtering hides restricted widgets from the viewer persona", () => {
    const { state, context } = fixtureContext();
    const apps = [
        {
            id: "builtin:research-workspace",
            workspaces: [
                {
                    key: "research",
                    widgetTypes: [
                        "security-search",
                        "credit-ratings",
                        "portfolio-exposure",
                    ],
                },
            ],
        },
        {
            id: "builtin:portfolio-desk",
            workspaces: [{ key: "desk", widgetTypes: ["portfolio-exposure"] }],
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
    const viewerSession = {
        access: buildEffectiveAccess(["showcase-viewers"]),
    };
    const analystSession = {
        access: buildEffectiveAccess(["showcase-members", "analytics"]),
    };
    const viewerEntries = filterCatalogueForSession(snapshot, {
        apps,
        session: viewerSession,
    }).entries.map((entry) => entry.widgetType);
    assert.ok(viewerEntries.includes("security-search"));
    assert.equal(viewerEntries.includes("credit-ratings"), false);
    assert.equal(viewerEntries.includes("portfolio-exposure"), false);

    const analystEntries = filterCatalogueForSession(snapshot, {
        apps,
        session: analystSession,
    }).entries.map((entry) => entry.widgetType);
    assert.ok(analystEntries.includes("security-search"));
    assert.ok(analystEntries.includes("credit-ratings"));
    assert.ok(analystEntries.includes("portfolio-exposure"));
});
