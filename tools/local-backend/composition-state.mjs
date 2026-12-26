import { validateCompositionDefinition } from "../projects/composition.mjs";
import {
    createCompositionExport,
    sameCompositionContent,
    validateCompositionExportDocument,
} from "../projects/composition-export.mjs";
import { appWorkspaceId, isNonEmptyString, isRecord } from "./catalog.mjs";

function failure(status, error, errors = []) {
    return { ok: false, status, error, errors };
}

function getCatalogApps(state) {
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

function authorizeCompositionWrite({
    session,
    registry,
    existing,
    nextOwnerProjectId,
}) {
    const ownerIds = new Set();
    if (existing && isNonEmptyString(existing.ownerProjectId)) {
        ownerIds.add(existing.ownerProjectId);
    }
    if (isNonEmptyString(nextOwnerProjectId)) {
        ownerIds.add(nextOwnerProjectId);
    }
    if (ownerIds.size === 0) {
        return failure(400, "Composition requires an ownerProjectId.");
    }
    for (const ownerId of ownerIds) {
        const record = registry?.get?.(ownerId);
        if (!record) {
            return failure(
                400,
                `ownerProjectId "${ownerId}" is not registered in configuration/projects.`,
            );
        }
        if (!isWorkflowMaintainer(session, record)) {
            return failure(
                403,
                existing && existing.ownerProjectId !== ownerId
                    ? `Transferring this composition to "${ownerId}" requires a maintainer or reviewer team for that project.`
                    : `Editing a "${ownerId}" composition requires a project maintainer or reviewer team.`,
            );
        }
    }
    return { ok: true };
}

function validateDefinitionAgainstWorkspace({
    definition,
    state,
    registry,
    catalogue,
    workflowId,
}) {
    return validateCompositionDefinition(definition, {
        apps: getCatalogApps(state),
        catalogue,
        registry,
        workflowId,
    });
}

function storeDefinition(state, definition) {
    const definitions = compositionDefinitions(state);
    const index = definitions.findIndex(
        (item) => item.workflowId === definition.workflowId,
    );
    if (index >= 0) {
        definitions[index] = definition;
    } else {
        definitions.push(definition);
    }
    definitions.sort((first, second) =>
        first.workflowId.localeCompare(second.workflowId),
    );
}

export function writeCompositionDefinition({
    state,
    registry,
    catalogue,
    workflowId,
    definition,
    expectedRevision,
    session,
    nowIso,
    dryRun = false,
}) {
    ensureCompositionState(state);
    if (!isRecord(definition)) {
        return failure(400, "Composition definition must be a JSON object.");
    }
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    const existing = findCompositionDefinition(state, workflowId);
    const currentRevision = existing?.revision ?? 0;
    if (expectedRevision !== currentRevision) {
        return failure(
            409,
            existing
                ? `Composition revision conflict: expected ${expectedRevision}, current revision is ${currentRevision}.`
                : "Composition does not exist; expectedRevision must be 0.",
        );
    }
    const authorization = authorizeCompositionWrite({
        session,
        registry,
        existing,
        nextOwnerProjectId: definition["ownerProjectId"],
    });
    if (!authorization.ok) {
        return authorization;
    }
    const errors = validateDefinitionAgainstWorkspace({
        definition: { ...definition, workflowId },
        state,
        registry,
        catalogue,
        workflowId,
    });
    if (errors.length > 0) {
        return failure(400, `Composition is invalid: ${errors[0]}`, errors);
    }
    const next = {
        ...definition,
        workflowId,
        revision: currentRevision + 1,
        updatedAt: nowIso,
    };
    if (!dryRun) {
        storeDefinition(state, next);
    }
    return { ok: true, definition: next, previousRevision: currentRevision };
}

export function importComposition({
    state,
    registry,
    catalogue,
    document,
    expectedRevision,
    session,
    nowIso,
    dryRun = false,
    skipAuthorization = false,
    requireExpectedRevision = true,
    seed = false,
}) {
    ensureCompositionState(state);
    const validated = validateCompositionExportDocument(document);
    if (validated.errors.length > 0) {
        return failure(
            400,
            validated.errors[0],
            validated.errors,
        );
    }
    const definition = validated.definition;
    const workflowId = validated.workflowId;
    if (
        expectedRevision !== undefined &&
        (!Number.isInteger(expectedRevision) || expectedRevision < 0)
    ) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    const existing = findCompositionDefinition(state, workflowId);
    const currentRevision = existing?.revision ?? 0;
    if (
        requireExpectedRevision &&
        expectedRevision === undefined
    ) {
        return failure(400, "Composition import requires expectedRevision.");
    }
    if (
        expectedRevision !== undefined &&
        expectedRevision !== currentRevision
    ) {
        return failure(
            409,
            existing
                ? `Composition revision conflict: expected ${expectedRevision}, current revision is ${currentRevision}.`
                : "Composition does not exist; expectedRevision must be 0.",
        );
    }
    if (!skipAuthorization) {
        const authorization = authorizeCompositionWrite({
            session,
            registry,
            existing,
            nextOwnerProjectId: definition.ownerProjectId,
        });
        if (!authorization.ok) {
            return authorization;
        }
    }
    const errors = validateDefinitionAgainstWorkspace({
        definition,
        state,
        registry,
        catalogue,
        workflowId,
    });
    if (errors.length > 0) {
        return failure(400, `Composition is invalid: ${errors[0]}`, errors);
    }
    if (existing && sameCompositionContent(existing, definition)) {
        return {
            ok: true,
            imported: false,
            unchanged: true,
            seed,
            definition: existing,
            revision: existing.revision,
            errors: [],
        };
    }
    const next = {
        ...definition,
        workflowId,
        revision: currentRevision + 1,
        updatedAt: nowIso,
    };
    if (!dryRun) {
        storeDefinition(state, next);
    }
    return {
        ok: true,
        imported: true,
        unchanged: false,
        seed,
        definition: next,
        previousRevision: existing?.revision ?? null,
        revision: next.revision,
        errors: [],
    };
}

function decisionLevel(access, id) {
    const decision = isRecord(access) ? access[id] : undefined;
    return isRecord(decision) && typeof decision["level"] === "string"
        ? decision["level"]
        : "visible";
}

function candidateCatalogueFromSnapshot(snapshot) {
    return (snapshot?.entries ?? []).map((entry) => ({
        widgetType: entry.widgetType,
        projectId: entry.projectId,
        publishes: entry.metadata?.publishes ?? [],
        subscribes: entry.metadata?.subscribes ?? [],
    }));
}

function publishAccessErrors({ definition, session, apps }) {
    const errors = [];
    const appLevel = decisionLevel(session?.access?.apps, definition.appId);
    if (appLevel !== "visible") {
        errors.push(
            `App "${definition.appId}" is restricted for this session.`,
        );
    }
    for (const workspace of definition.workspaces ?? []) {
        const workspaceKey = workspace?.key;
        if (!isNonEmptyString(workspaceKey)) {
            continue;
        }
        const workspaceId = appWorkspaceId(definition.appId, workspaceKey);
        const workspaceLevel = decisionLevel(
            session?.access?.workspaces,
            workspaceId,
        );
        if (workspaceLevel !== "visible") {
            errors.push(
                `Workspace "${workspaceKey}" in app "${definition.appId}" is restricted for this session.`,
            );
        }
        const widgetDecisions = isRecord(session?.access?.widgets)
            ? session.access.widgets[workspaceId]
            : undefined;
        for (const widgetType of workspace.widgetTypes ?? []) {
            const widgetLevel = decisionLevel(widgetDecisions, widgetType);
            if (widgetLevel !== "visible") {
                errors.push(
                    `Widget type "${widgetType}" in workspace "${workspaceKey}" is restricted for this session.`,
                );
            }
        }
    }
    if (Array.isArray(apps) && apps.length === 0) {
        errors.push("The shared app catalog is empty.");
    }
    return errors;
}

function publishAvailabilityErrors({ definition, snapshot, environment }) {
    const errors = [];
    const entriesByType = new Map(
        (snapshot?.entries ?? []).map((entry) => [entry.widgetType, entry]),
    );
    for (const workspace of definition.workspaces ?? []) {
        const workspaceKey = workspace?.key ?? "unknown";
        for (const widgetType of workspace.widgetTypes ?? []) {
            const entry = entriesByType.get(widgetType);
            if (!entry) {
                errors.push(
                    `Widget type "${widgetType}" in workspace "${workspaceKey}" is unavailable in environment "${environment}".`,
                );
                continue;
            }
            if (entry.disabled === true) {
                errors.push(
                    `Widget type "${widgetType}" in workspace "${workspaceKey}" is unavailable in environment "${environment}": ${entry.disabledReason ?? "disabled"}.`,
                );
            }
        }
    }
    return errors;
}

export function publishComposition({
    state,
    registry,
    environment,
    workflowId,
    expectedRevision,
    expectedPublicationRevision,
    reason,
    session,
    nowIso,
    dryRun = false,
}) {
    ensureCompositionState(state);
    if (!isNonEmptyString(environment)) {
        return failure(400, "Composition environment is required.");
    }
    const snapshot = state.catalogues?.snapshots?.[environment];
    if (!isRecord(snapshot)) {
        return failure(
            404,
            `No catalogue snapshot exists for environment "${environment}".`,
        );
    }
    const definition = findCompositionDefinition(state, workflowId);
    if (!definition) {
        return failure(
            404,
            `Composition "${workflowId}" was not found.`,
        );
    }
    const record = registry?.get?.(definition.ownerProjectId);
    if (!record) {
        return failure(
            400,
            `ownerProjectId "${definition.ownerProjectId}" is not registered in configuration/projects.`,
        );
    }
    if (!record.supportedEnvironments?.includes(environment)) {
        return failure(
            400,
            `Project "${definition.ownerProjectId}" does not support environment "${environment}".`,
        );
    }
    if (!isWorkflowMaintainer(session, record)) {
        return failure(
            403,
            `Publishing a "${definition.ownerProjectId}" composition requires a workflow maintainer team for that project.`,
        );
    }
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    if (
        !Number.isInteger(expectedPublicationRevision) ||
        expectedPublicationRevision < 0
    ) {
        return failure(
            400,
            "expectedPublicationRevision must be a non-negative integer.",
        );
    }
    if (expectedRevision !== definition.revision) {
        return failure(
            409,
            `Composition revision conflict: expected ${expectedRevision}, current revision is ${definition.revision}.`,
        );
    }
    const publications = publicationsForEnvironment(state, environment);
    const existingPublication = publications.find(
        (publication) => publication.workflowId === workflowId,
    );
    const currentPublicationRevision =
        existingPublication?.publicationRevision ?? 0;
    if (expectedPublicationRevision !== currentPublicationRevision) {
        return failure(
            409,
            existingPublication
                ? `Composition publication revision conflict: expected ${expectedPublicationRevision}, current publication revision is ${currentPublicationRevision}.`
                : "Composition has not been published to this environment; expectedPublicationRevision must be 0.",
        );
    }
    const apps = getCatalogApps(state);
    const candidateCatalogue = candidateCatalogueFromSnapshot(snapshot);
    const availabilityErrors = publishAvailabilityErrors({
        definition,
        snapshot,
        environment,
    });
    const accessErrors = publishAccessErrors({
        definition,
        session,
        apps,
    });
    const structuralErrors = validateCompositionDefinition(definition, {
        apps,
        catalogue: candidateCatalogue,
        registry,
        workflowId,
    });
    const errors = [
        ...new Set([
            ...availabilityErrors,
            ...accessErrors,
            ...structuralErrors,
        ]),
    ];
    if (errors.length > 0) {
        return failure(
            400,
            `Composition cannot be published: ${errors[0]}`,
            errors,
        );
    }
    if (dryRun) {
        return {
            ok: true,
            dryRun: true,
            definition,
            publication: existingPublication ?? null,
            catalogueRevision: snapshot.catalogueRevision,
            errors: [],
        };
    }
    const publication = {
        environment,
        workflowId,
        appId: definition.appId,
        ownerProjectId: definition.ownerProjectId,
        definitionRevision: definition.revision,
        publicationRevision: currentPublicationRevision + 1,
        catalogueRevision: snapshot.catalogueRevision,
        publishedAt: nowIso,
        publishedBy: session?.user?.id ?? "unknown",
        approvedBy: teamsForSession(session).sort(),
    };
    if (isNonEmptyString(reason)) {
        publication.reason = reason;
    }
    if (existingPublication) {
        const index = publications.findIndex(
            (item) => item.workflowId === workflowId,
        );
        publications[index] = publication;
    } else {
        publications.push(publication);
    }
    publications.sort((first, second) =>
        first.workflowId.localeCompare(second.workflowId),
    );
    return {
        ok: true,
        definition,
        publication,
        catalogueRevision: snapshot.catalogueRevision,
        errors: [],
    };
}

export function createCompositionExportDocument(definition, options) {
    return createCompositionExport(definition, options);
}
