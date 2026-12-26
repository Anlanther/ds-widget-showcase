import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildEffectiveAccess } from "../local-backend/access-rules.mjs";
import {
    loadReleaseConfiguration,
    loadReleaseConfigurationOrThrow,
    toSeedPointerEnvironments,
} from "./release-fixtures.mjs";
import {
    validatePointerFixture,
    validateReleaseDescriptor,
} from "./release-validation.mjs";
import {
    buildCatalogueSnapshot,
    filterCatalogueForSession,
} from "./catalogue.mjs";
import {
    promoteProjectRelease,
    refreshCatalogueSnapshot,
    rollbackProjectRelease,
    setWidgetDisabled,
} from "./release-state.mjs";
import { computeDirectoryDigest } from "./registry-assets.mjs";
import { satisfyVersion } from "./semver.mjs";

const NOW = "2026-12-25T12:00:00.000Z";

function fixtureContext() {
    const configuration = loadReleaseConfigurationOrThrow();
    const releases = structuredClone(configuration.releases);
    const pointersByEnvironment = toSeedPointerEnvironments(
        configuration.pointersByEnvironment,
    );
    const state = {
        releases: { seeded: true, descriptors: releases },
        releasePointers: {
            seeded: true,
            environments: pointersByEnvironment,
        },
        disabledWidgets: { seeded: true, entries: [] },
        releaseAudit: { seeded: true, entries: [] },
        catalogues: { seeded: true, snapshots: {} },
    };
    for (const environment of Object.keys(pointersByEnvironment)) {
        refreshCatalogueSnapshot(state, environment, {
            hostProfile: configuration.hostProfile,
            generatedAt: NOW,
            bump: false,
        });
    }
    return {
        configuration,
        state,
        context: {
            registry: configuration.registry,
            inventory: configuration.inventory,
            hostProfile: configuration.hostProfile,
            workspaceRoot: configuration.workspaceRoot,
        },
    };
}

function session(id, teams) {
    return { user: { id }, teams };
}

function descriptorByRelease(releases, projectId, releaseId) {
    return releases.find(
        (descriptor) =>
            descriptor.projectId === projectId &&
            descriptor.releaseId === releaseId,
    );
}

test("semver ranges gate host contract and singleton compatibility", () => {
    assert.equal(satisfyVersion("22.3.4", "~22.3.0"), true);
    assert.equal(satisfyVersion("23.0.0", "~22.3.0"), false);
    assert.equal(satisfyVersion("1.4.0", "^1.0.0"), true);
    assert.equal(satisfyVersion("2.0.0", "^1.0.0"), false);
    assert.equal(satisfyVersion("0.0.0", "^0.0.0"), true);
    assert.equal(satisfyVersion("0.0.1", "^0.0.0"), false);
    assert.equal(satisfyVersion("1.2.0", ">=1.0.0 <2.0.0"), true);
});

test("fixture releases and pointers validate against the registry and host profile", () => {
    const configuration = loadReleaseConfiguration();
    assert.deepEqual(configuration.errors, []);
    assert.equal(configuration.releases.length, 8);
    assert.deepEqual(Object.keys(configuration.pointersByEnvironment).sort(), [
        "development",
        "preview",
    ]);
});

test("release descriptors reject duplicates, unapproved origins and incompatible runtime requirements", () => {
    const { configuration } = fixtureContext();
    const base = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.0.0",
        ),
    );
    const validate = (descriptor) =>
        validateReleaseDescriptor(descriptor, {
            fileName: `${descriptor.releaseId}.json`,
            registry: configuration.registry,
            inventory: configuration.inventory,
            hostProfile: configuration.hostProfile,
            workspaceRoot: configuration.workspaceRoot,
        });

    const duplicateWidget = structuredClone(base);
    duplicateWidget.widgets.push(structuredClone(duplicateWidget.widgets[0]));
    assert.ok(
        validate(duplicateWidget).some((error) =>
            error.includes("duplicate widgetType"),
        ),
    );

    const duplicateContainer = structuredClone(base);
    duplicateContainer.widgets[1].container =
        duplicateContainer.widgets[0].container;
    assert.ok(
        validate(duplicateContainer).some(
            (error) =>
                error.includes("container must match") ||
                error.includes("duplicate container"),
        ),
    );

    const unapprovedOrigin = structuredClone(base);
    unapprovedOrigin.widgets[0].remoteEntry =
        "https://unapproved.example.com/releases/widgets/issuer-research/security-search/1.0.0/remoteEntry.js";
    assert.ok(
        validate(unapprovedOrigin).some((error) =>
            error.includes("not in the approved remote origins"),
        ),
    );

    const wrongPath = structuredClone(base);
    wrongPath.widgets[0].remoteEntry =
        "http://localhost:4300/widgets/issuer-research/security-search/1.0.0/remoteEntry.js";
    assert.ok(
        validate(wrongPath).some((error) =>
            error.includes("immutable release asset"),
        ),
    );

    const mismatchedOwner = structuredClone(base);
    mismatchedOwner.widgets[0].projectId = "portfolio-exposure";
    assert.ok(
        validate(mismatchedOwner).some((error) =>
            error.includes("projectId must match the release descriptor"),
        ),
    );

    const incompatibleContract = structuredClone(base);
    incompatibleContract.widgets[0].hostContractRange = "^2.0.0";
    assert.ok(
        validate(incompatibleContract).some((error) =>
            error.includes("does not support host contract"),
        ),
    );

    const incompatibleSingleton = structuredClone(base);
    incompatibleSingleton.widgets[0].requiredSingletons["@angular/core"] =
        "^21.0.0";
    assert.ok(
        validate(incompatibleSingleton).some((error) =>
            error.includes('the host provides "22.3.4"'),
        ),
    );

    const missingSmokeEvidence = structuredClone(base);
    missingSmokeEvidence.testEvidence = [];
    assert.ok(
        validate(missingSmokeEvidence).some((error) =>
            error.includes("testEvidence"),
        ),
    );

    const failedEvidence = structuredClone(base);
    failedEvidence.testEvidence[0].status = "failed";
    assert.ok(
        validate(failedEvidence).some((error) =>
            error.includes("passed evidence"),
        ),
    );
});

test("pointer fixtures reject missing releases and duplicate active widgets", () => {
    const { configuration } = fixtureContext();
    const pointerFixture = {
        schemaVersion: 1,
        environment: "preview",
        pointers: [
            {
                projectId: "issuer-research",
                releaseId: "missing-release",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-investment-research",
            },
            {
                projectId: "issuer-research",
                releaseId: "issuer-research-1.0.0",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-investment-research",
            },
        ],
    };
    const errors = validatePointerFixture(pointerFixture, {
        fileName: "pointers.json",
        environment: "preview",
        registry: configuration.registry,
        releases: configuration.releases,
        inventory: configuration.inventory,
        hostProfile: configuration.hostProfile,
        workspaceRoot: configuration.workspaceRoot,
    });
    assert.ok(errors.some((error) => error.includes("does not exist")));
    assert.ok(errors.some((error) => error.includes("duplicate pointer")));

    const duplicateWidgets = {
        schemaVersion: 1,
        environment: "preview",
        pointers: [
            {
                projectId: "issuer-research",
                releaseId: "issuer-research-1.0.0",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-investment-research",
            },
            {
                projectId: "portfolio-exposure",
                releaseId: "portfolio-exposure-1.0.0",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-portfolio-management",
            },
        ],
    };
    const releases = structuredClone(configuration.releases);
    const portfolioDescriptor = descriptorByRelease(
        releases,
        "portfolio-exposure",
        "portfolio-exposure-1.0.0",
    );
    portfolioDescriptor.widgets[0].widgetType = "credit-ratings";
    portfolioDescriptor.widgets[0].container = "widgets_credit_ratings";
    const duplicateErrors = validatePointerFixture(duplicateWidgets, {
        fileName: "pointers.json",
        environment: "preview",
        registry: configuration.registry,
        releases,
        inventory: configuration.inventory,
        hostProfile: configuration.hostProfile,
        workspaceRoot: configuration.workspaceRoot,
    });
    assert.ok(
        duplicateErrors.some((error) =>
            error.includes('widget type "credit-ratings" is also provided'),
        ),
    );
});

test("promotion updates one project pointer and catalogue without touching another project", () => {
    const { state, context } = fixtureContext();
    const beforePortfolio = structuredClone(
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "portfolio-exposure",
        ),
    );
    const beforeCatalogue = state.catalogues.snapshots.development;
    assert.equal(beforeCatalogue.catalogueRevision, 1);

    const promoted = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.3.0",
        expectedRevision: 1,
        reason: "Promote pilot build",
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(promoted.ok, true);
    assert.equal(promoted.pointer.releaseId, "issuer-research-1.3.0");
    assert.equal(promoted.pointer.revision, 2);
    assert.equal(promoted.pointer.previousReleaseId, "issuer-research-1.2.0");
    assert.equal(promoted.catalogue.catalogueRevision, 2);
    assert.equal(
        promoted.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).version,
        "1.3.0",
    );
    const afterPortfolio =
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "portfolio-exposure",
        );
    assert.deepEqual(afterPortfolio, beforePortfolio);
    assert.equal(
        state.catalogues.snapshots.development.entries.find(
            (entry) => entry.widgetType === "portfolio-exposure",
        ).version,
        "1.1.0",
    );
    assert.equal(state.releaseAudit.entries.at(-1).action, "promote");

    const stale = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.2.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(stale.ok, false);
    assert.equal(stale.status, 409);

    const denied = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "portfolio-exposure",
        releaseId: "portfolio-exposure-1.1.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 403);
});

test("rollback restores only the failed project and stale rollbacks are rejected", () => {
    const { state, context } = fixtureContext();
    const analyst = session("analyst", ["team-investment-research"]);
    const promoted = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.3.0",
        expectedRevision: 1,
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(promoted.ok, true);
    const beforeOtherPointer = structuredClone(
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "showcase-examples",
        ),
    );

    const wrongFailedRelease = rollbackProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 2,
        failedReleaseId: "issuer-research-1.2.0",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(wrongFailedRelease.ok, false);
    assert.equal(wrongFailedRelease.status, 409);

    const staleRollback = rollbackProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 1,
        failedReleaseId: "issuer-research-1.3.0",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(staleRollback.ok, false);
    assert.equal(staleRollback.status, 409);

    const rolledBack = rollbackProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 2,
        failedReleaseId: "issuer-research-1.3.0",
        reason: "Smoke test regression",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(rolledBack.ok, true);
    assert.equal(rolledBack.pointer.releaseId, "issuer-research-1.2.0");
    assert.equal(rolledBack.pointer.revision, 3);
    assert.equal(rolledBack.pointer.previousReleaseId, "issuer-research-1.3.0");
    assert.equal(
        rolledBack.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).version,
        "1.2.0",
    );
    assert.equal(rolledBack.catalogue.catalogueRevision, 3);
    const otherPointer =
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "showcase-examples",
        );
    assert.deepEqual(otherPointer, beforeOtherPointer);
    assert.equal(state.releaseAudit.entries.at(-1).action, "rollback");
});

test("catalogue snapshots can disable and restore a widget with an audited core-only control", () => {
    const { state, context } = fixtureContext();
    const analyst = session("analyst", ["team-investment-research"]);
    const admin = session("admin", ["team-core", "team-investment-research"]);
    const snapshot = state.catalogues.snapshots.development;
    assert.equal(snapshot.catalogueRevision, 1);

    const denied = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 403);

    const missingReason = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(missingReason.ok, false);
    assert.equal(missingReason.status, 400);

    const stale = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 99,
        reason: "Broken remote",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(stale.ok, false);
    assert.equal(stale.status, 409);

    const disabled = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(disabled.ok, true);
    assert.equal(disabled.catalogue.catalogueRevision, 2);
    const disabledEntry = disabled.catalogue.entries.find(
        (entry) => entry.widgetType === "security-search",
    );
    assert.equal(disabledEntry.disabled, true);
    assert.equal(disabledEntry.disabledReason, "Broken remote");
    assert.equal(disabled.auditEntry.action, "disable");

    const restored = setWidgetDisabled({
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: false,
        expectedCatalogueRevision: 2,
        reason: "Restored after verification",
        session: admin,
        nowIso: NOW,
    });
    assert.equal(restored.ok, true);
    assert.equal(restored.catalogue.catalogueRevision, 3);
    assert.equal(
        restored.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).disabled,
        false,
    );
    assert.equal(restored.auditEntry.action, "restore");
});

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

test("asset digests are deterministic and change with content", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "widget-assets-"));
    try {
        mkdirSync(path.join(root, "assets"), { recursive: true });
        writeFileSync(path.join(root, "assets", "remoteEntry.js"), "one");
        writeFileSync(path.join(root, "assets", "chunk.js"), "chunk");
        const first = computeDirectoryDigest(path.join(root, "assets"));
        assert.match(first, /^sha256:[a-f0-9]{64}$/);
        assert.equal(first, computeDirectoryDigest(path.join(root, "assets")));
        writeFileSync(path.join(root, "assets", "chunk.js"), "changed");
        assert.notEqual(
            first,
            computeDirectoryDigest(path.join(root, "assets")),
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
