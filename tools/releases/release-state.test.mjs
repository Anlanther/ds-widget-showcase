import assert from "node:assert/strict";
import test from "node:test";
import {
    loadReleaseConfigurationOrThrow,
    toSeedPointerEnvironments,
} from "./release-fixtures.mjs";
import {
    auditEntriesFromState,
    catalogueSnapshotFor,
    disabledWidgetEntries,
    findPointerRecord,
    pointersForEnvironment,
    promoteProjectRelease,
    refreshCatalogueSnapshot,
    registerReleaseDescriptor,
    releaseDescriptorsFromState,
    rollbackProjectRelease,
    setWidgetDisabled,
} from "./release-state.mjs";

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

function descriptorFor(configuration, projectId, releaseId) {
    return structuredClone(
        configuration.releases.find(
            (descriptor) =>
                descriptor.projectId === projectId &&
                descriptor.releaseId === releaseId,
        ),
    );
}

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

test("promotion validates environment, project, approval, revision and compatibility", () => {
    const { state, context, configuration } = fixtureContext();
    const baseInput = {
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.2.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(promoteProjectRelease({ ...baseInput, environment: "" }), {
        ok: false,
        status: 400,
        error: "Release environment is required.",
    });
    assert.deepEqual(
        promoteProjectRelease({ ...baseInput, projectId: "missing-project" }),
        { ok: false, status: 404, error: 'Unknown project "missing-project".' },
    );
    assert.deepEqual(
        promoteProjectRelease({
            ...baseInput,
            environment: "production",
        }),
        {
            ok: false,
            status: 400,
            error: 'Project "issuer-research" does not support environment "production".',
        },
    );
    assert.equal(
        promoteProjectRelease({
            ...baseInput,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    assert.equal(
        promoteProjectRelease({ ...baseInput, expectedRevision: -1 }).error,
        "expectedRevision must be a non-negative integer.",
    );
    assert.equal(
        promoteProjectRelease({ ...baseInput, releaseId: "" }).error,
        "releaseId is required.",
    );
    assert.equal(
        promoteProjectRelease({ ...baseInput, releaseId: "missing" }).status,
        404,
    );

    const incompatibleState = structuredClone(state);
    const incompatible = descriptorFor(
        configuration,
        "issuer-research",
        "issuer-research-1.2.0",
    );
    incompatible.widgets[0].hostContractRange = "^9.0.0";
    incompatibleState.releases.descriptors =
        incompatibleState.releases.descriptors.map((descriptor) =>
            descriptor.projectId === "issuer-research" &&
            descriptor.releaseId === "issuer-research-1.2.0"
                ? incompatible
                : descriptor,
        );
    const incompatibleResult = promoteProjectRelease({
        ...baseInput,
        state: incompatibleState,
    });
    assert.equal(incompatibleResult.status, 400);
    assert.match(
        incompatibleResult.error,
        /^Release descriptor is not compatible with the host:/,
    );

    const noPointerState = structuredClone(state);
    noPointerState.releasePointers.environments.development.pointers = [];
    assert.equal(
        promoteProjectRelease({
            ...baseInput,
            state: noPointerState,
            expectedRevision: 1,
        }).error,
        "Release pointer does not exist; expectedRevision must be 0.",
    );
});

test("rollback validates project, approval, revision, failed release and previous release", () => {
    const { state, context } = fixtureContext();
    const baseInput = {
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(
        rollbackProjectRelease({ ...baseInput, projectId: "missing-project" }),
        { ok: false, status: 404, error: 'Unknown project "missing-project".' },
    );
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    assert.equal(
        rollbackProjectRelease({ ...baseInput, expectedRevision: -1 }).error,
        "expectedRevision must be a non-negative integer.",
    );
    const noPointerState = structuredClone(state);
    noPointerState.releasePointers.environments.development.pointers = [];
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            state: noPointerState,
        }).error,
        'No release pointer exists for project "issuer-research" in development.',
    );
    assert.equal(
        rollbackProjectRelease({ ...baseInput, expectedRevision: 2 }).status,
        409,
    );
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            failedReleaseId: "issuer-research-1.0.0",
        }).status,
        409,
    );
    assert.equal(
        rollbackProjectRelease({ ...baseInput }).error,
        'Project "issuer-research" has no previous release to restore in development.',
    );

    const promotedState = structuredClone(state);
    promoteProjectRelease({
        state: promotedState,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.3.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    const missingPreviousState = structuredClone(promotedState);
    missingPreviousState.releases.descriptors =
        missingPreviousState.releases.descriptors.filter(
            (descriptor) =>
                !(
                    descriptor.projectId === "issuer-research" &&
                    descriptor.releaseId === "issuer-research-1.2.0"
                ),
        );
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            state: missingPreviousState,
            expectedRevision: 2,
            failedReleaseId: "issuer-research-1.3.0",
        }).error,
        'Previous release "issuer-research-1.2.0" for project "issuer-research" is not available.',
    );
    const incompatibleState = structuredClone(promotedState);
    incompatibleState.releases.descriptors =
        incompatibleState.releases.descriptors.map((descriptor) => {
            if (
                descriptor.projectId === "issuer-research" &&
                descriptor.releaseId === "issuer-research-1.2.0"
            ) {
                const changed = structuredClone(descriptor);
                changed.widgets[0].hostContractRange = "^9.0.0";
                return changed;
            }
            return descriptor;
        });
    const incompatible = rollbackProjectRelease({
        ...baseInput,
        state: incompatibleState,
        expectedRevision: 2,
        failedReleaseId: "issuer-research-1.3.0",
    });
    assert.equal(incompatible.status, 400);
    assert.match(
        incompatible.error,
        /^Previous release is not compatible with the host:/,
    );
});

test("widget availability validates team, flag, reason, revision and active entries", () => {
    const { state, context } = fixtureContext();
    const baseInput = {
        state,
        registry: context.registry,
        hostProfile: context.hostProfile,
        environment: "development",
        widgetType: "security-search",
        disabled: true,
        expectedCatalogueRevision: 1,
        reason: "Broken remote",
        session: session("admin", ["team-core"]),
        nowIso: NOW,
    };
    assert.equal(
        setWidgetDisabled({
            ...baseInput,
            session: session("analyst", ["team-investment-research"]),
        }).status,
        403,
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, disabled: "yes" }).error,
        "disabled must be a boolean.",
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, reason: "" }).error,
        "A non-empty reason is required for availability changes.",
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, expectedCatalogueRevision: -1 })
            .error,
        "expectedCatalogueRevision must be a non-negative integer.",
    );
    const noSnapshotState = structuredClone(state);
    noSnapshotState.catalogues.snapshots.development = undefined;
    assert.equal(
        setWidgetDisabled({ ...baseInput, state: noSnapshotState }).error,
        'No catalogue snapshot exists for environment "development".',
    );
    assert.equal(
        setWidgetDisabled({
            ...baseInput,
            expectedCatalogueRevision: 99,
        }).status,
        409,
    );
    assert.equal(
        setWidgetDisabled({
            ...baseInput,
            widgetType: "missing-widget",
        }).error,
        'Widget "missing-widget" is not active in environment "development".',
    );
    assert.equal(
        setWidgetDisabled({ ...baseInput, disabled: false }).error,
        'Widget "security-search" is not disabled in environment "development".',
    );

    const disabled = setWidgetDisabled(baseInput);
    assert.equal(disabled.ok, true);
    const disabledAgain = setWidgetDisabled({
        ...baseInput,
        expectedCatalogueRevision: 2,
    });
    assert.equal(disabledAgain.ok, true);
    assert.equal(disabledAgain.catalogue.catalogueRevision, 3);
    const restored = setWidgetDisabled({
        ...baseInput,
        disabled: false,
        expectedCatalogueRevision: 3,
    });
    assert.equal(restored.ok, true);
    assert.equal(restored.auditEntry.action, "restore");

    const invalidCatalogueState = structuredClone(state);
    const portfolioDescriptor = invalidCatalogueState.releases.descriptors.find(
        (descriptor) =>
            descriptor.projectId === "portfolio-exposure" &&
            descriptor.releaseId === "portfolio-exposure-1.1.0",
    );
    portfolioDescriptor.widgets[0].widgetType = "security-search";
    portfolioDescriptor.widgets[0].container = "widgets_security_search";
    const invalidCatalogue = setWidgetDisabled({
        ...baseInput,
        state: invalidCatalogueState,
        expectedCatalogueRevision:
            invalidCatalogueState.catalogues.snapshots.development
                .catalogueRevision,
    });
    assert.equal(invalidCatalogue.status, 400);
    assert.match(invalidCatalogue.error, /^Catalogue snapshot is invalid:/);
});

test("release registration validates descriptor content, team access and immutability", () => {
    const { state, context, configuration } = fixtureContext();
    const baseInput = {
        state,
        ...context,
        session: session("maintainer", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(
        registerReleaseDescriptor({ ...baseInput, descriptor: null }),
        {
            ok: false,
            status: 400,
            error: "Release descriptor must be a JSON object.",
        },
    );
    assert.deepEqual(
        registerReleaseDescriptor({ ...baseInput, descriptor: {} }),
        {
            ok: false,
            status: 400,
            error: "Release descriptor requires projectId and releaseId.",
        },
    );
    const descriptor = descriptorFor(
        configuration,
        "issuer-research",
        "issuer-research-1.0.0",
    );
    assert.deepEqual(
        registerReleaseDescriptor({
            ...baseInput,
            descriptor: { ...descriptor, projectId: "missing-project" },
            session: session("maintainer", ["team-core"]),
        }),
        {
            ok: false,
            status: 404,
            error: 'Unknown project "missing-project".',
        },
    );
    assert.equal(
        registerReleaseDescriptor({
            ...baseInput,
            descriptor,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    const invalidDescriptor = structuredClone(descriptor);
    invalidDescriptor.schemaVersion = 2;
    const invalid = registerReleaseDescriptor({
        ...baseInput,
        descriptor: invalidDescriptor,
    });
    assert.equal(invalid.status, 400);
    assert.match(
        invalid.error,
        /^Release descriptor is invalid: schemaVersion must be 1\./,
    );
    assert.equal(
        registerReleaseDescriptor({ ...baseInput, descriptor }).error,
        'Release "issuer-research-1.0.0" for project "issuer-research" already exists and is immutable.',
    );
    const changedDescriptor = structuredClone(descriptor);
    changedDescriptor.buildCommit = "abcdef1234567";
    assert.equal(
        registerReleaseDescriptor({
            ...baseInput,
            descriptor: changedDescriptor,
        }).error,
        'Release "issuer-research-1.0.0" for project "issuer-research" already exists with different content.',
    );

    const newDescriptor = structuredClone(descriptor);
    newDescriptor.releaseId = "issuer-research-9.9.9";
    const beforeAudit = state.releaseAudit.entries.length;
    const registered = registerReleaseDescriptor({
        ...baseInput,
        descriptor: newDescriptor,
    });
    assert.equal(registered.ok, true);
    assert.equal(registered.descriptor, newDescriptor);
    assert.equal(state.releaseAudit.entries.length, beforeAudit + 1);
    const auditEntry = state.releaseAudit.entries.at(-1);
    assert.equal(auditEntry.action, "register-release");
    assert.equal(auditEntry.environment, null);
    assert.equal(auditEntry.projectId, "issuer-research");
    assert.equal(auditEntry.releaseId, "issuer-research-9.9.9");
    assert.equal(auditEntry.actor, "maintainer");
    assert.deepEqual(auditEntry.actorTeams, ["team-investment-research"]);
    assert.equal(auditEntry.at, NOW);
});
