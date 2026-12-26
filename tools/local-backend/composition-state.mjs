import { createCompositionExport } from "../projects/composition-export.mjs";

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
} from "./composition-records.mjs";
export { writeCompositionDefinition } from "./composition-write-pipeline.mjs";
export { importComposition } from "./composition-import.mjs";
export { publishComposition } from "./composition-publish.mjs";

export function createCompositionExportDocument(definition, options) {
    return createCompositionExport(definition, options);
}
