import { DateService } from "../date-service.mjs";
import { createCompositionExport } from "../projects/composition-export.mjs";
import { loadProjectRegistry } from "../projects/project-registry.mjs";
import { loadWidgetCatalogue } from "../projects/widget-inventory.mjs";
import { isRecord } from "../shared/validation.mjs";
import { appWorkspaceId } from "./catalog.mjs";
import { searchCatalogue } from "./composition-search.mjs";
import {
    compositionDefinitions,
    findCompositionDefinition,
    importComposition,
    publicationsForEnvironment,
    publishComposition,
    writeCompositionDefinition,
} from "./composition-state.mjs";
import { HttpError, readJsonBody, respondJson } from "./http.mjs";

function getCatalogApps(state) {
    return isRecord(state.catalog) && Array.isArray(state.catalog["apps"])
        ? state.catalog["apps"]
        : [];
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
        (workspace) =>
            !workspaceHidden(session, definition.appId, workspace["key"]),
    );
    return workspaces.length === definition.workspaces.length
        ? definition
        : { ...definition, workspaces };
}

function compositionContext() {
    try {
        return {
            catalogue: loadWidgetCatalogue(),
            registry: loadProjectRegistry(),
        };
    } catch (error) {
        throw new HttpError(
            500,
            error instanceof Error
                ? error.message
                : "The candidate widget catalogue is invalid.",
        );
    }
}

function requireResult(result) {
    if (!result.ok) {
        throw new HttpError(result.status, result.error, result.errors ?? []);
    }
    return result;
}

function searchQueryFromRequest(req) {
    const { searchParams } = new URL(req.url ?? "/", "http://localhost");
    return {
        q: searchParams.get("q") ?? searchParams.get("query") ?? undefined,
        domainId:
            searchParams.get("domainId") ??
            searchParams.get("domain") ??
            undefined,
        projectId:
            searchParams.get("projectId") ??
            searchParams.get("project") ??
            undefined,
        publishes: searchParams.get("publishes") ?? undefined,
        subscribes: searchParams.get("subscribes") ?? undefined,
        available: searchParams.get("available") ?? undefined,
    };
}

export function createCompositionRoutes({ store, requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/compositions",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                const definitions = compositionDefinitions(state)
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
                const definition = findCompositionDefinition(
                    state,
                    params.workflowId,
                );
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
            method: "GET",
            path: "/api/compositions/:workflowId/export",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const definition = findCompositionDefinition(
                    state,
                    params.workflowId,
                );
                const visible = definition
                    ? visibleDefinition(session, definition)
                    : undefined;
                if (!visible) {
                    throw new HttpError(
                        404,
                        `Composition "${params.workflowId}" was not found.`,
                    );
                }
                respondJson(
                    req,
                    res,
                    200,
                    createCompositionExport(visible, {
                        exportedAt: DateService.nowISO(),
                    }),
                );
            },
        },
        {
            method: "PUT",
            path: "/api/compositions/:workflowId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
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
                const context = compositionContext();
                const result = requireResult(
                    writeCompositionDefinition({
                        state,
                        registry: context.registry,
                        catalogue: context.catalogue,
                        workflowId: params.workflowId,
                        definition,
                        expectedRevision,
                        session,
                        nowIso: DateService.nowISO(),
                    }),
                );
                await store.save();
                respondJson(req, res, 200, result.definition);
            },
        },
        {
            method: "POST",
            path: "/api/compositions/import",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Composition import payload must be an object.",
                    );
                }
                const document = isRecord(body["document"])
                    ? body["document"]
                    : body;
                const dryRun = body["dryRun"] === true;
                const context = compositionContext();
                const result = requireResult(
                    importComposition({
                        state,
                        registry: context.registry,
                        catalogue: context.catalogue,
                        document,
                        expectedRevision: body["expectedRevision"],
                        session,
                        nowIso: DateService.nowISO(),
                        dryRun,
                        requireExpectedRevision: true,
                    }),
                );
                if (result.imported && !dryRun) {
                    await store.save();
                }
                respondJson(req, res, 200, {
                    imported: result.imported,
                    unchanged: result.unchanged,
                    revision: result.revision,
                    definition: result.definition,
                    ...(dryRun ? { dryRun: true } : {}),
                });
            },
        },
        {
            method: "GET",
            path: "/api/environments/:environment/compositions",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const snapshot =
                    state.catalogues?.snapshots?.[params.environment];
                if (!isRecord(snapshot)) {
                    throw new HttpError(
                        404,
                        `Catalogue snapshot "${params.environment}" was not found.`,
                    );
                }
                const compositions = publicationsForEnvironment(
                    state,
                    params.environment,
                ).flatMap((publication) => {
                    const definition = findCompositionDefinition(
                        state,
                        publication.workflowId,
                    );
                    if (!definition) {
                        return [];
                    }
                    const visible = visibleDefinition(session, definition);
                    return visible ? [{ ...visible, publication }] : [];
                });
                respondJson(req, res, 200, {
                    environment: params.environment,
                    catalogueRevision: snapshot.catalogueRevision,
                    compositions,
                });
            },
        },
        {
            method: "PUT",
            path: "/api/environments/:environment/compositions/:workflowId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Composition publish payload must be an object.",
                    );
                }
                const context = compositionContext();
                const dryRun = body["dryRun"] === true;
                const result = requireResult(
                    publishComposition({
                        state,
                        registry: context.registry,
                        environment: params.environment,
                        workflowId: params.workflowId,
                        expectedRevision: body["expectedRevision"],
                        expectedPublicationRevision:
                            body["expectedPublicationRevision"],
                        reason: body["reason"],
                        session,
                        nowIso: DateService.nowISO(),
                        dryRun,
                    }),
                );
                if (!dryRun) {
                    await store.save();
                }
                respondJson(req, res, 200, {
                    publication: result.publication,
                    definition: result.definition,
                    catalogueRevision: result.catalogueRevision,
                    ...(dryRun ? { dryRun: true } : {}),
                });
            },
        },
        {
            method: "GET",
            path: "/api/catalogues/:environment/search",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const snapshot =
                    state.catalogues?.snapshots?.[params.environment];
                if (!isRecord(snapshot)) {
                    throw new HttpError(
                        404,
                        `Catalogue snapshot "${params.environment}" was not found.`,
                    );
                }
                const context = compositionContext();
                respondJson(
                    req,
                    res,
                    200,
                    searchCatalogue({
                        snapshot,
                        apps: getCatalogApps(state),
                        session,
                        registry: context.registry,
                        query: searchQueryFromRequest(req),
                    }),
                );
            },
        },
    ];
}
