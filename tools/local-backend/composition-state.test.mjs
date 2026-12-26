import assert from "node:assert/strict";
import test from "node:test";
import { buildEffectiveAccess } from "./access-rules.mjs";
import { createSeedCatalog } from "./app-catalog.seed.mjs";
import { searchCatalogue } from "./composition-search.mjs";
import {
    createCompositionExportDocument,
    ensureCompositionState,
    findCompositionDefinition,
    findCompositionPublication,
    importComposition,
    publishComposition,
    workflowMaintainerProjects,
    writeCompositionDefinition,
} from "./composition-state.mjs";
import {
    createSeedCompositionState,
    normalizeStoredCompositionPublications,
} from "./compositions.mjs";
import { loadProjectRegistry } from "../projects/project-registry.mjs";
import { loadWidgetCatalogue } from "../projects/widget-inventory.mjs";
import { createCompositionExport } from "../projects/composition-export.mjs";
import { createSeedReleaseState } from "./releases.mjs";

const NOW = "2026-12-25T12:00:00.000Z";

function createContext() {
    const state = {
        catalog: createSeedCatalog(),
        ...createSeedCompositionState(),
        ...createSeedReleaseState(),
    };
    ensureCompositionState(state);
    return {
        state,
        registry: loadProjectRegistry(),
        catalogue: loadWidgetCatalogue(),
    };
}

function session(id, teams, groups = []) {
    return {
        user: { id },
        teams,
        access: buildEffectiveAccess(groups),
    };
}

function cloneDefinition(context, workflowId) {
    const definition = findCompositionDefinition(context.state, workflowId);
    return definition ? structuredClone(definition) : undefined;
}

test("seed publications are restored deterministically", () => {
    const context = createContext();
    assert.equal(
        findCompositionPublication(
            context.state,
            "development",
            "research-workspace",
        )?.publicationRevision,
        1,
    );
    assert.equal(
        findCompositionPublication(
            context.state,
            "preview",
            "research-task-routing",
        )?.definitionRevision,
        1,
    );
    const normalized = normalizeStoredCompositionPublications(undefined);
    assert.equal(normalized.changed, true);
    assert.equal(
        normalized.compositionPublications.environments.development.publications
            .length >= 1,
        true,
    );
});

test("importing unchanged composition seeds is idempotent", () => {
    const context = createContext();
    const existing = cloneDefinition(context, "research-workspace");
    const document = createCompositionExport(existing, { exportedAt: NOW });
    const result = importComposition({
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document,
        expectedRevision: existing.revision,
        session: session("admin", ["team-core", "team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(result.ok, true);
    assert.equal(result.imported, false);
    assert.equal(result.unchanged, true);
    assert.equal(result.revision, existing.revision);
    assert.equal(
        findCompositionDefinition(context.state, "research-workspace").revision,
        existing.revision,
    );

    const changed = structuredClone(existing);
    changed.workspaces[0].placements[0].x = 1;
    delete changed.revision;
    delete changed.updatedAt;
    const changedResult = importComposition({
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document: createCompositionExport(
            { ...changed, revision: 1 },
            { exportedAt: NOW },
        ),
        expectedRevision: existing.revision,
        session: session("admin", ["team-core", "team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(changedResult.ok, true);
    assert.equal(changedResult.imported, true);
    assert.equal(changedResult.revision, existing.revision + 1);
});

test("composition imports reject stale revisions, invalid references and unsupported versions", () => {
    const context = createContext();
    const existing = cloneDefinition(context, "research-workspace");
    const document = createCompositionExport(existing, { exportedAt: NOW });
    const admin = session("admin", ["team-investment-research"]);

    const stale = importComposition({
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document,
        expectedRevision: 0,
        session: admin,
        nowIso: NOW,
    });
    assert.equal(stale.ok, false);
    assert.equal(stale.status, 409);

    const versioned = importComposition({
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document: { ...document, exportVersion: 2 },
        expectedRevision: existing.revision,
        session: admin,
        nowIso: NOW,
    });
    assert.equal(versioned.ok, false);
    assert.equal(versioned.status, 400);

    const invalid = structuredClone(existing);
    invalid.workspaces[0].widgetTypes.push("missing-widget");
    delete invalid.revision;
    delete invalid.updatedAt;
    const rejected = importComposition({
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document: createCompositionExport(
            { ...invalid, revision: existing.revision },
            { exportedAt: NOW },
        ),
        expectedRevision: existing.revision,
        session: admin,
        nowIso: NOW,
    });
    assert.equal(rejected.ok, false);
    assert.equal(rejected.status, 400);
    assert.ok(
        rejected.errors.some((error) => error.includes("missing-widget")),
    );
    assert.equal(
        findCompositionDefinition(context.state, "research-workspace").revision,
        existing.revision,
    );
});

test("workflow maintainer teams are derived from project maintainers and reviewers", () => {
    const context = createContext();
    const workflowSession = session("analyst", ["team-workflow-automation"]);
    assert.ok(
        workflowMaintainerProjects(context.registry, workflowSession).includes(
            "research-task-routing",
        ),
    );
    assert.equal(
        workflowMaintainerProjects(context.registry, workflowSession).includes(
            "research-workspace",
        ),
        false,
    );
    const existing = cloneDefinition(context, "research-workspace");
    const denied = importComposition({
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document: createCompositionExport(existing, { exportedAt: NOW }),
        expectedRevision: existing.revision,
        session: workflowSession,
        nowIso: NOW,
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 403);
});

test("workflow maintainers promote multi-domain compositions without widget release rights", () => {
    const context = createContext();
    const workflowSession = session(
        "analyst",
        ["team-workflow-automation", "team-client-reporting"],
        ["showcase-members", "analytics"],
    );
    const result = publishComposition({
        state: context.state,
        registry: context.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        reason: "Promote routing workflow",
        session: workflowSession,
        nowIso: NOW,
    });
    assert.equal(result.ok, true);
    assert.equal(result.publication.publicationRevision, 2);
    assert.equal(result.publication.definitionRevision, 1);
    assert.equal(result.publication.catalogueRevision, 1);
    assert.deepEqual(result.publication.approvedBy, [
        "team-client-reporting",
        "team-workflow-automation",
    ]);

    const notMaintainer = publishComposition({
        state: context.state,
        registry: context.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 2,
        session: session("issuer", ["team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(notMaintainer.ok, false);
    assert.equal(notMaintainer.status, 403);

    const staleDefinition = publishComposition({
        state: context.state,
        registry: context.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 0,
        expectedPublicationRevision: 2,
        session: workflowSession,
        nowIso: NOW,
    });
    assert.equal(staleDefinition.status, 409);

    const stalePublication = publishComposition({
        state: context.state,
        registry: context.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        session: workflowSession,
        nowIso: NOW,
    });
    assert.equal(stalePublication.status, 409);
});

test("publish-time validation rejects unavailable, restricted and incompatible references before partial publish", () => {
    const workflowSession = session(
        "analyst",
        ["team-workflow-automation"],
        ["showcase-members", "analytics"],
    );

    const unavailableContext = createContext();
    const snapshot = unavailableContext.state.catalogues.snapshots.development;
    const creditRatings = snapshot.entries.find(
        (entry) => entry.widgetType === "credit-ratings",
    );
    creditRatings.disabled = true;
    creditRatings.disabledReason = "Maintenance window";
    const unavailable = publishComposition({
        state: unavailableContext.state,
        registry: unavailableContext.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        session: workflowSession,
        nowIso: NOW,
    });
    assert.equal(unavailable.ok, false);
    assert.equal(unavailable.status, 400);
    assert.ok(
        unavailable.errors.some((error) => error.includes("unavailable")),
    );
    assert.equal(
        findCompositionPublication(
            unavailableContext.state,
            "development",
            "research-task-routing",
        ).publicationRevision,
        1,
    );

    const restrictedContext = createContext();
    const restrictedSession = {
        ...workflowSession,
        access: {
            apps: {},
            workspaces: {
                "app:builtin:research-task-routing:screening": {
                    level: "hidden",
                    reason: "Restricted workspace",
                },
            },
            widgets: {},
        },
    };
    const restricted = publishComposition({
        state: restrictedContext.state,
        registry: restrictedContext.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        session: restrictedSession,
        nowIso: NOW,
    });
    assert.equal(restricted.ok, false);
    assert.equal(restricted.status, 400);
    assert.ok(restricted.errors.some((error) => error.includes("restricted")));
    assert.equal(
        findCompositionPublication(
            restrictedContext.state,
            "development",
            "research-task-routing",
        ).publicationRevision,
        1,
    );

    const incompatibleContext = createContext();
    const definition = findCompositionDefinition(
        incompatibleContext.state,
        "research-task-routing",
    );
    definition.workspaces[0].requiredLinks[0].message =
        "research.instrument-selected.v2";
    const incompatible = publishComposition({
        state: incompatibleContext.state,
        registry: incompatibleContext.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        session: workflowSession,
        nowIso: NOW,
    });
    assert.equal(incompatible.ok, false);
    assert.equal(incompatible.status, 400);
    assert.ok(
        incompatible.errors.some((error) => error.includes("does not publish")),
    );
    assert.equal(
        findCompositionPublication(
            incompatibleContext.state,
            "development",
            "research-task-routing",
        ).publicationRevision,
        1,
    );

    const dryRunContext = createContext();
    const dryRun = publishComposition({
        state: dryRunContext.state,
        registry: dryRunContext.registry,
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        session: workflowSession,
        nowIso: NOW,
        dryRun: true,
    });
    assert.equal(dryRun.ok, true);
    assert.equal(dryRun.dryRun, true);
    assert.equal(
        findCompositionPublication(
            dryRunContext.state,
            "development",
            "research-task-routing",
        ).publicationRevision,
        1,
    );
});

test("composition writes enforce shape, revision, authorization and validation rules", () => {
    const context = createContext();
    const admin = session("admin", ["team-core", "team-investment-research"]);
    const existing = cloneDefinition(context, "research-workspace");
    const baseInput = {
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        workflowId: "research-workspace",
        expectedRevision: existing.revision,
        session: admin,
        nowIso: NOW,
    };

    assert.deepEqual(
        writeCompositionDefinition({ ...baseInput, definition: null }),
        {
            ok: false,
            status: 400,
            error: "Composition definition must be a JSON object.",
            errors: [],
        },
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            definition: existing,
            expectedRevision: -1,
        }).error,
        "expectedRevision must be a non-negative integer.",
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            definition: existing,
            expectedRevision: existing.revision - 1,
        }).error,
        `Composition revision conflict: expected ${existing.revision - 1}, current revision is ${existing.revision}.`,
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            workflowId: "missing-workflow",
            definition: { ...existing, workflowId: "missing-workflow" },
            expectedRevision: 1,
        }).error,
        "Composition does not exist; expectedRevision must be 0.",
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            workflowId: "new-workflow",
            definition: {
                ...existing,
                workflowId: "new-workflow",
                ownerProjectId: undefined,
            },
            expectedRevision: 0,
        }).error,
        "Composition requires an ownerProjectId.",
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            definition: { ...existing, ownerProjectId: "missing-project" },
        }).error,
        'ownerProjectId "missing-project" is not registered in configuration/projects.',
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            session: session("outsider", ["team-portfolio-management"]),
            definition: existing,
        }).error,
        'Editing a "issuer-research" composition requires a project maintainer or reviewer team.',
    );
    assert.equal(
        writeCompositionDefinition({
            ...baseInput,
            definition: { ...existing, ownerProjectId: "portfolio-exposure" },
        }).error,
        'Transferring this composition to "portfolio-exposure" requires a maintainer or reviewer team for that project.',
    );

    const invalid = structuredClone(existing);
    invalid.workspaces[0].widgetTypes.push("missing-widget");
    const invalidResult = writeCompositionDefinition({
        ...baseInput,
        definition: invalid,
    });
    assert.equal(invalidResult.ok, false);
    assert.equal(invalidResult.status, 400);
    assert.match(invalidResult.error, /^Composition is invalid: /);
    assert.ok(
        invalidResult.errors.some((error) => error.includes("missing-widget")),
    );

    const changed = structuredClone(existing);
    changed.workspaces[0].placements[0].x = 2;
    delete changed.revision;
    delete changed.updatedAt;
    const dryRun = writeCompositionDefinition({
        ...baseInput,
        definition: changed,
        dryRun: true,
    });
    assert.equal(dryRun.ok, true);
    assert.equal(dryRun.definition.revision, existing.revision + 1);
    assert.equal(dryRun.definition.updatedAt, NOW);
    assert.equal(
        findCompositionDefinition(context.state, "research-workspace").revision,
        existing.revision,
    );
    const written = writeCompositionDefinition({
        ...baseInput,
        definition: changed,
    });
    assert.equal(written.ok, true);
    assert.equal(written.previousRevision, existing.revision);
    assert.equal(
        findCompositionDefinition(context.state, "research-workspace")
            .workspaces[0].placements[0].x,
        2,
    );

    const createContextState = { catalog: createSeedCatalog() };
    ensureCompositionState(createContextState);
    const created = writeCompositionDefinition({
        ...baseInput,
        state: createContextState,
        definition: changed,
        expectedRevision: 0,
    });
    assert.equal(created.ok, true);
    assert.equal(created.definition.revision, 1);
});

test("composition imports validate expected revisions, exports, authorization and dry runs", () => {
    const context = createContext();
    const admin = session("admin", ["team-core", "team-investment-research"]);
    const existing = cloneDefinition(context, "research-workspace");
    const document = createCompositionExport(existing, { exportedAt: NOW });
    const baseInput = {
        state: context.state,
        registry: context.registry,
        catalogue: context.catalogue,
        document,
        expectedRevision: existing.revision,
        session: admin,
        nowIso: NOW,
    };

    assert.deepEqual(importComposition({ ...baseInput, document: null }), {
        ok: false,
        status: 400,
        error: "Composition export document must be a JSON object.",
        errors: ["Composition export document must be a JSON object."],
    });
    assert.equal(
        importComposition({ ...baseInput, expectedRevision: -1 }).error,
        "expectedRevision must be a non-negative integer.",
    );
    assert.equal(
        importComposition({ ...baseInput, expectedRevision: undefined }).error,
        "Composition import requires expectedRevision.",
    );
    const freshState = { catalog: createSeedCatalog() };
    ensureCompositionState(freshState);
    assert.equal(
        importComposition({
            ...baseInput,
            state: freshState,
            expectedRevision: 1,
        }).error,
        "Composition does not exist; expectedRevision must be 0.",
    );
    assert.equal(
        importComposition({
            ...baseInput,
            session: session("outsider", ["team-portfolio-management"]),
        }).error,
        'Editing a "issuer-research" composition requires a project maintainer or reviewer team.',
    );
    const skipped = importComposition({
        ...baseInput,
        session: session("outsider", []),
        skipAuthorization: true,
        requireExpectedRevision: false,
        expectedRevision: undefined,
        seed: true,
    });
    assert.equal(skipped.ok, true);
    assert.equal(skipped.imported, false);
    assert.equal(skipped.unchanged, true);
    assert.equal(skipped.seed, true);

    const changed = structuredClone(existing);
    changed.workspaces[0].placements[0].x = 3;
    delete changed.revision;
    delete changed.updatedAt;
    const changedDocument = createCompositionExport(
        { ...changed, revision: existing.revision },
        { exportedAt: NOW },
    );
    const dryRun = importComposition({
        ...baseInput,
        document: changedDocument,
        dryRun: true,
    });
    assert.equal(dryRun.ok, true);
    assert.equal(dryRun.imported, true);
    assert.equal(dryRun.unchanged, false);
    assert.equal(dryRun.revision, existing.revision + 1);
    assert.equal(
        findCompositionDefinition(context.state, "research-workspace").revision,
        existing.revision,
    );
    const exported = createCompositionExportDocument(existing, {
        exportedAt: NOW,
    });
    assert.equal(exported.workflowId, existing.workflowId);
});

test("publishing compositions validates availability, access, structure and revisions", () => {
    const workflowSession = session(
        "analyst",
        ["team-workflow-automation"],
        ["showcase-members", "analytics"],
    );
    const baseInput = {
        environment: "development",
        workflowId: "research-task-routing",
        expectedRevision: 1,
        expectedPublicationRevision: 1,
        session: workflowSession,
        nowIso: NOW,
    };

    const missingEnvironmentContext = createContext();
    assert.equal(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            environment: " ",
        }).error,
        "Composition environment is required.",
    );
    assert.deepEqual(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            environment: "staging",
        }),
        {
            ok: false,
            status: 404,
            error: 'No catalogue snapshot exists for environment "staging".',
            errors: [],
        },
    );
    assert.equal(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            workflowId: "missing-workflow",
        }).error,
        'Composition "missing-workflow" was not found.',
    );

    const unregisteredOwnerContext = createContext();
    findCompositionDefinition(
        unregisteredOwnerContext.state,
        "research-task-routing",
    ).ownerProjectId = "missing-project";
    assert.equal(
        publishComposition({
            state: unregisteredOwnerContext.state,
            registry: unregisteredOwnerContext.registry,
            ...baseInput,
        }).error,
        'ownerProjectId "missing-project" is not registered in configuration/projects.',
    );

    const unsupportedContext = createContext();
    unsupportedContext.state.catalogues.snapshots.production = {
        ...structuredClone(
            unsupportedContext.state.catalogues.snapshots.development,
        ),
        environment: "production",
    };
    assert.equal(
        publishComposition({
            state: unsupportedContext.state,
            registry: unsupportedContext.registry,
            ...baseInput,
            environment: "production",
        }).error,
        'Project "research-task-routing" does not support environment "production".',
    );
    assert.equal(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            session: session("outsider", ["team-investment-research"]),
        }).error,
        'Publishing a "research-task-routing" composition requires a workflow maintainer team for that project.',
    );
    assert.equal(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            expectedRevision: -1,
        }).error,
        "expectedRevision must be a non-negative integer.",
    );
    assert.equal(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            expectedPublicationRevision: -1,
        }).error,
        "expectedPublicationRevision must be a non-negative integer.",
    );
    assert.equal(
        publishComposition({
            state: missingEnvironmentContext.state,
            registry: missingEnvironmentContext.registry,
            ...baseInput,
            expectedRevision: 0,
        }).error,
        "Composition revision conflict: expected 0, current revision is 1.",
    );

    const unpublishedContext = createContext();
    unpublishedContext.state.compositionPublications.environments = {};
    assert.equal(
        publishComposition({
            state: unpublishedContext.state,
            registry: unpublishedContext.registry,
            ...baseInput,
            expectedPublicationRevision: 1,
        }).error,
        "Composition has not been published to this environment; expectedPublicationRevision must be 0.",
    );

    const emptyCatalogContext = createContext();
    emptyCatalogContext.state.catalog.apps = [];
    const emptyCatalog = publishComposition({
        state: emptyCatalogContext.state,
        registry: emptyCatalogContext.registry,
        ...baseInput,
    });
    assert.equal(emptyCatalog.ok, false);
    assert.equal(emptyCatalog.status, 400);
    assert.ok(
        emptyCatalog.errors.includes("The shared app catalog is empty."),
        emptyCatalog.errors.join("\n"),
    );

    const restrictedContext = createContext();
    const definition = findCompositionDefinition(
        restrictedContext.state,
        "research-task-routing",
    );
    const workspace = definition.workspaces[0];
    const workspaceId = `app:${definition.appId}:${workspace.key}`;
    const restrictedSession = {
        ...workflowSession,
        access: {
            apps: {
                [definition.appId]: {
                    level: "hidden",
                    reason: "Restricted app",
                },
            },
            workspaces: {
                [workspaceId]: {
                    level: "locked",
                    reason: "Restricted workspace",
                },
            },
            widgets: {
                [workspaceId]: {
                    [workspace.widgetTypes[0]]: {
                        level: "hidden",
                        reason: "Restricted widget",
                    },
                },
            },
        },
    };
    const restricted = publishComposition({
        state: restrictedContext.state,
        registry: restrictedContext.registry,
        ...baseInput,
        session: restrictedSession,
    });
    assert.equal(restricted.ok, false);
    assert.equal(restricted.status, 400);
    assert.ok(
        restricted.errors.includes(
            `App "${definition.appId}" is restricted for this session.`,
        ),
    );
    assert.ok(
        restricted.errors.includes(
            `Workspace "${workspace.key}" in app "${definition.appId}" is restricted for this session.`,
        ),
    );
    assert.ok(
        restricted.errors.includes(
            `Widget type "${workspace.widgetTypes[0]}" in workspace "${workspace.key}" is restricted for this session.`,
        ),
    );

    const dryRunContext = createContext();
    dryRunContext.state.compositionPublications.environments = {};
    const dryRun = publishComposition({
        state: dryRunContext.state,
        registry: dryRunContext.registry,
        ...baseInput,
        expectedPublicationRevision: 0,
        dryRun: true,
    });
    assert.equal(dryRun.ok, true);
    assert.equal(dryRun.dryRun, true);
    assert.equal(dryRun.publication, null);
    assert.equal(dryRun.catalogueRevision, 1);
});

test("catalogue search filters by session access, query, ownership and capabilities", () => {
    const context = createContext();
    const snapshot = context.state.catalogues.snapshots.development;

    const viewer = session("viewer", [], ["showcase-viewers"]);
    const viewerResults = searchCatalogue({
        snapshot,
        apps: context.state.catalog.apps,
        session: viewer,
        registry: context.registry,
        query: { q: "" },
    });
    const viewerTypes = viewerResults.entries.map((entry) => entry.widgetType);
    assert.ok(viewerTypes.includes("security-search"));
    assert.equal(viewerTypes.includes("credit-ratings"), false);
    assert.equal(viewerTypes.includes("portfolio-exposure"), false);
    assert.ok(
        viewerResults.entries.every(
            (entry) => typeof entry.available === "boolean",
        ),
    );

    const analyst = session(
        "analyst",
        ["team-workflow-automation"],
        ["showcase-members", "analytics"],
    );
    const all = searchCatalogue({
        snapshot,
        apps: context.state.catalog.apps,
        session: analyst,
        registry: context.registry,
        query: { q: "research" },
    });
    const allTypes = all.entries.map((entry) => entry.widgetType);
    assert.ok(allTypes.includes("security-search"));
    assert.ok(allTypes.includes("credit-ratings"));

    const publisher = searchCatalogue({
        snapshot,
        apps: context.state.catalog.apps,
        session: analyst,
        registry: context.registry,
        query: { publishes: "research.instrument-selected.v1" },
    });
    assert.deepEqual(
        publisher.entries.map((entry) => entry.widgetType),
        ["security-search"],
    );

    const domain = searchCatalogue({
        snapshot,
        apps: context.state.catalog.apps,
        session: analyst,
        registry: context.registry,
        query: { domainId: "investment-research" },
    });
    assert.deepEqual(domain.entries.map((entry) => entry.widgetType).sort(), [
        "credit-ratings",
        "security-search",
    ]);

    const disabledSnapshot = structuredClone(snapshot);
    const chart = disabledSnapshot.entries.find(
        (entry) => entry.widgetType === "core-chart",
    );
    chart.disabled = true;
    chart.disabledReason = "Maintenance";
    const available = searchCatalogue({
        snapshot: disabledSnapshot,
        apps: context.state.catalog.apps,
        session: analyst,
        registry: context.registry,
        query: { available: "true" },
    });
    assert.equal(
        available.entries.some((entry) => entry.widgetType === "core-chart"),
        false,
    );
});
