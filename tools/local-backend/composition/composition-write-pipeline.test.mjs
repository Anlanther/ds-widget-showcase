import assert from "node:assert/strict";
import test from "node:test";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import {
  ensureCompositionState,
  findCompositionDefinition,
  writeCompositionDefinition,
} from "../composition-state.mjs";
import {
  NOW,
  cloneDefinition,
  createContext,
  session,
} from "./composition-test-helpers.mjs";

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
    findCompositionDefinition(context.state, "research-workspace").workspaces[0]
      .placements[0].x,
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
