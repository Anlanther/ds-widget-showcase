import assert from "node:assert/strict";
import test from "node:test";
import { createCompositionExport } from "../../projects/composition/composition-export.mjs";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import {
  createCompositionExportDocument,
  ensureCompositionState,
  findCompositionDefinition,
  importComposition,
  workflowMaintainerProjects,
} from "../composition-state.mjs";
import {
  NOW,
  cloneDefinition,
  createContext,
  session,
} from "./composition-test-helpers.mjs";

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
  assert.ok(rejected.errors.some((error) => error.includes("missing-widget")));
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
