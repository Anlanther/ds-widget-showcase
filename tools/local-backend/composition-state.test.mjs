import assert from "node:assert/strict";
import test from "node:test";
import { buildEffectiveAccess } from "./access-rules.mjs";
import { createSeedCatalog } from "./app-catalog.seed.mjs";
import { searchCatalogue } from "./composition-search.mjs";
import {
    ensureCompositionState,
    findCompositionDefinition,
    findCompositionPublication,
    importComposition,
    publishComposition,
    workflowMaintainerProjects,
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
        normalized.compositionPublications.environments.development
            .publications.length >= 1,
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
    const snapshot =
        unavailableContext.state.catalogues.snapshots.development;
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
    assert.ok(unavailable.errors.some((error) => error.includes("unavailable")));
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
        incompatible.errors.some((error) =>
            error.includes("does not publish"),
        ),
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
    assert.deepEqual(
        domain.entries.map((entry) => entry.widgetType).sort(),
        ["credit-ratings", "security-search"],
    );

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
