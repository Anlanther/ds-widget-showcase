import { buildEffectiveAccess } from "../auth/access-rules.mjs";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import {
  ensureCompositionState,
  findCompositionDefinition,
} from "../composition-state.mjs";
import { createSeedCompositionState } from "../compositions.mjs";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWidgetCatalogue } from "../../projects/widget-inventory.mjs";
import { createSeedReleaseState } from "../releases.mjs";

export const NOW = "2026-12-25T12:00:00.000Z";

export function createContext() {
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

export function session(id, teams, groups = []) {
  return {
    user: { id },
    teams,
    access: buildEffectiveAccess(groups),
  };
}

export function cloneDefinition(context, workflowId) {
  const definition = findCompositionDefinition(context.state, workflowId);
  return definition ? structuredClone(definition) : undefined;
}
