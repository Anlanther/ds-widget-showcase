import { createCompositionExport } from "../projects/composition/composition-export.mjs";

export {
    compositionDefinitions,
    ensureCompositionState,
    findCompositionDefinition,
    findCompositionPublication,
    hasTeamAccess,
    isWorkflowMaintainer,
    publicationsForEnvironment,
    teamsForSession,
    workflowMaintainerProjects,
    workflowMaintainerTeams,
} from "./composition/composition-records.mjs";
export { writeCompositionDefinition } from "./composition/composition-write-pipeline.mjs";
export { importComposition } from "./composition/composition-import.mjs";
export { publishComposition } from "./composition/composition-publish.mjs";

export function createCompositionExportDocument(definition, options) {
    return createCompositionExport(definition, options);
}
