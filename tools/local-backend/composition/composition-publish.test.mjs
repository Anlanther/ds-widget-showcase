import assert from "node:assert/strict";
import test from "node:test";
import {
  findCompositionDefinition,
  findCompositionPublication,
  publishComposition,
} from "../composition-state.mjs";
import { NOW, createContext, session } from "./composition-test-helpers.mjs";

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
