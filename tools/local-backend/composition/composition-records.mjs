import { failure as failureResult } from "../../shared/results/results.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export function compositionFailure(status, error, errors = []) {
    return failureResult(status, error, errors);
}

export function getCatalogApps(state) {
    return isRecord(state.catalog) && Array.isArray(state.catalog["apps"])
        ? state.catalog["apps"]
        : [];
}

export function ensureCompositionState(state) {
    if (
        !isRecord(state.compositions) ||
        !Array.isArray(state.compositions["definitions"])
    ) {
        state.compositions = { seeded: true, definitions: [] };
    }
    if (
        !isRecord(state.compositionPublications) ||
        !isRecord(state.compositionPublications["environments"])
    ) {
        state.compositionPublications = { seeded: true, environments: {} };
    }
    return state;
}

export function compositionDefinitions(state) {
    return ensureCompositionState(state).compositions.definitions;
}

export function findCompositionDefinition(state, workflowId) {
    return compositionDefinitions(state).find(
        (definition) => definition.workflowId === workflowId,
    );
}

export function publicationsForEnvironment(state, environment) {
    const environments =
        ensureCompositionState(state).compositionPublications.environments;
    if (!isRecord(environments[environment])) {
        environments[environment] = { environment, publications: [] };
    }
    if (!Array.isArray(environments[environment]["publications"])) {
        environments[environment]["publications"] = [];
    }
    return environments[environment]["publications"];
}

export function findCompositionPublication(state, environment, workflowId) {
    return publicationsForEnvironment(state, environment).find(
        (publication) => publication.workflowId === workflowId,
    );
}

export function teamsForSession(session) {
    return Array.isArray(session?.teams)
        ? session.teams.filter(isNonEmptyString)
        : [];
}

export function hasTeamAccess(session, allowedTeams) {
    const sessionTeams = new Set(teamsForSession(session));
    return (allowedTeams ?? []).some((team) => sessionTeams.has(team));
}

export function workflowMaintainerTeams(record) {
    return [
        ...new Set([
            ...(record?.maintainers ?? []),
            ...(record?.reviewers ?? []),
        ]),
    ];
}

export function isWorkflowMaintainer(session, record) {
    return hasTeamAccess(session, workflowMaintainerTeams(record));
}

export function workflowMaintainerProjects(registry, session) {
    const projects = [];
    for (const record of registry?.values?.() ?? []) {
        if (isWorkflowMaintainer(session, record)) {
            projects.push(record.projectId);
        }
    }
    return projects.sort();
}
