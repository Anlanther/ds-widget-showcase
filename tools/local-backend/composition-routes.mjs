import { DateService } from "../date-service.mjs";
import { validateCompositionDefinition } from "../projects/composition.mjs";
import { loadProjectRegistry } from "../projects/project-registry.mjs";
import { loadWidgetCatalogue } from "../projects/widget-inventory.mjs";
import { appWorkspaceId, isRecord } from "./catalog.mjs";
import { HttpError, readJsonBody, respondJson } from "./http.mjs";

const COMPOSITION_CAPABILITY_MESSAGE =
    "Editing shared compositions requires the workspace-admin role.";

function requireCapability(session, capability, deniedMessage) {
    if (!session.capabilities?.[capability]) {
        throw new HttpError(403, deniedMessage);
    }
}

function getCompositions(state) {
    if (
        !isRecord(state.compositions) ||
        !Array.isArray(state.compositions["definitions"])
    ) {
        state.compositions = { seeded: true, definitions: [] };
    }
    return state.compositions;
}

function appHidden(session, appId) {
    const decision = session.access?.apps?.[appId];
    return isRecord(decision) && decision["level"] === "hidden";
}

function workspaceHidden(session, appId, workspaceKey) {
    const decision =
        session.access?.workspaces?.[appWorkspaceId(appId, workspaceKey)];
    return isRecord(decision) && decision["level"] === "hidden";
}

function visibleDefinition(session, definition) {
    if (appHidden(session, definition.appId)) {
        return undefined;
    }
    const workspaces = definition.workspaces.filter(
        (workspace) => !workspaceHidden(session, definition.appId, workspace["key"]),
    );
    return workspaces.length === definition.workspaces.length
        ? definition
        : { ...definition, workspaces };
}

function findDefinition(state, workflowId) {
    return getCompositions(state).definitions.find(
        (definition) => definition.workflowId === workflowId,
    );
}

export function createCompositionRoutes({ store, requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/compositions",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                const definitions = getCompositions(state).definitions
                    .map((definition) => visibleDefinition(session, definition))
                    .filter(Boolean);
                respondJson(req, res, 200, definitions);
            },
        },
        {
            method: "GET",
            path: "/api/compositions/:workflowId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const definition = findDefinition(state, params.workflowId);
                if (!definition) {
                    throw new HttpError(
                        404,
                        `Composition "${params.workflowId}" was not found.`,
                    );
                }
                const visible = visibleDefinition(session, definition);
                if (!visible) {
                    throw new HttpError(
                        404,
                        `Composition "${params.workflowId}" was not found.`,
                    );
                }
                respondJson(req, res, 200, visible);
            },
        },
        {
            method: "PUT",
            path: "/api/compositions/:workflowId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageApps",
                    COMPOSITION_CAPABILITY_MESSAGE,
                );
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Composition write payload must be an object.",
                    );
                }
                const expectedRevision = body["expectedRevision"];
                const definition = body["definition"];
                if (
                    !Number.isInteger(expectedRevision) ||
                    expectedRevision < 0 ||
                    !isRecord(definition)
                ) {
                    throw new HttpError(
                        400,
                        "Composition writes require expectedRevision and a definition object.",
                    );
                }
                const existing = findDefinition(state, params.workflowId);
                const currentRevision = existing ? existing.revision : 0;
                if (expectedRevision !== currentRevision) {
                    throw new HttpError(
                        409,
                        existing
                            ? `Composition revision conflict: expected ${expectedRevision}, current revision is ${currentRevision}.`
                            : "Composition does not exist; expectedRevision must be 0.",
                    );
                }
                let catalogue;
                let registry;
                try {
                    catalogue = loadWidgetCatalogue();
                    registry = loadProjectRegistry();
                } catch (error) {
                    throw new HttpError(
                        400,
                        error instanceof Error
                            ? error.message
                            : "The candidate widget catalogue is invalid.",
                    );
                }
                const errors = validateCompositionDefinition(definition, {
                    apps: getCatalogApps(state),
                    catalogue,
                    registry,
                    workflowId: params.workflowId,
                });
                if (errors.length > 0) {
                    throw new HttpError(
                        400,
                        `Composition is invalid: ${errors[0]}`,
                    );
                }
                const next = {
                    ...definition,
                    workflowId: params.workflowId,
                    revision: currentRevision + 1,
                    updatedAt: DateService.nowISO(),
                };
                const compositions = getCompositions(state);
                if (existing) {
                    const index = compositions.definitions.findIndex(
                        (item) => item.workflowId === params.workflowId,
                    );
                    compositions.definitions[index] = next;
                } else {
                    compositions.definitions.push(next);
                }
                await store.save();
                respondJson(req, res, 200, next);
            },
        },
    ];
}

function getCatalogApps(state) {
    return isRecord(state.catalog) && Array.isArray(state.catalog["apps"])
        ? state.catalog["apps"]
        : [];
}
