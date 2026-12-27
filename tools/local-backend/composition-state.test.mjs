import assert from "node:assert/strict";
import test from "node:test";
import { findCompositionPublication } from "./composition-state.mjs";
import { normalizeStoredCompositionPublications } from "./compositions.mjs";
import { createContext } from "./composition/composition-test-helpers.mjs";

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
