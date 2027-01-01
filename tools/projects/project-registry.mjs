export { DEFAULT_WORKSPACE_ROOT } from "./support/workspace.mjs";
export {
    buildCodeownersContent,
    TEAM_HANDLE_PREFIX,
    validateCodeowners,
} from "./ownership/ownership.mjs";
export { validateProjectRecord } from "./records/project-validation.mjs";
export {
    checkSharedPackageCoverage,
    hasProject,
    listIntegrationSuitePaths,
    loadProjectRegistry,
    readProjectRegistry,
    validateProjectE2eCatalog,
} from "./records/project-registry.mjs";
