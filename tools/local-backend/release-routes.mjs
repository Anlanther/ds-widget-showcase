import { DateService } from "../date-service.mjs";
import { loadReleaseConfigurationOrThrow } from "../releases/release-fixtures.mjs";
import { filterCatalogueForSession } from "../releases/catalogue.mjs";
import {
    auditEntriesFromState,
    catalogueSnapshotFor,
    disabledWidgetEntries,
    findPointerRecord,
    pointersForEnvironment,
    promoteProjectRelease,
    registerReleaseDescriptor,
    releaseDescriptorsFromState,
    rollbackProjectRelease,
    setWidgetDisabled,
} from "../releases/release-state.mjs";
import { isNonEmptyString, isRecord } from "../shared/validation.mjs";
import { HttpError, readJsonBody, respondJson } from "./http.mjs";

function getCatalogApps(state) {
    return isRecord(state.catalog) && Array.isArray(state.catalog["apps"])
        ? state.catalog["apps"]
        : [];
}

function releaseContext() {
    try {
        return loadReleaseConfigurationOrThrow();
    } catch (error) {
        throw new HttpError(
            500,
            error instanceof Error
                ? error.message
                : "Release configuration is invalid.",
        );
    }
}

function requireResult(result) {
    if (!result.ok) {
        throw new HttpError(result.status, result.error);
    }
    return result;
}

export function createReleaseRoutes({ store, requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/releases",
            handler: async ({ req, res, state }) => {
                await requireSession(req);
                respondJson(req, res, 200, releaseDescriptorsFromState(state));
            },
        },
        {
            method: "GET",
            path: "/api/releases/audit",
            handler: async ({ req, res, state }) => {
                await requireSession(req);
                respondJson(req, res, 200, auditEntriesFromState(state));
            },
        },
        {
            method: "GET",
            path: "/api/releases/:projectId/:releaseId",
            handler: async ({ req, res, state, params }) => {
                await requireSession(req);
                const descriptor = releaseDescriptorsFromState(state).find(
                    (item) =>
                        item.projectId === params.projectId &&
                        item.releaseId === params.releaseId,
                );
                if (!descriptor) {
                    throw new HttpError(
                        404,
                        "Release descriptor was not found.",
                    );
                }
                respondJson(req, res, 200, descriptor);
            },
        },
        {
            method: "POST",
            path: "/api/releases",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                const descriptor = await readJsonBody(req);
                const context = releaseContext();
                const result = requireResult(
                    registerReleaseDescriptor({
                        state,
                        registry: context.registry,
                        inventory: context.inventory,
                        hostProfile: context.hostProfile,
                        workspaceRoot: context.workspaceRoot,
                        descriptor,
                        session,
                        nowIso: DateService.nowISO(),
                    }),
                );
                await store.save();
                respondJson(req, res, 201, result.descriptor);
            },
        },
        {
            method: "GET",
            path: "/api/environments/:environment/pointers",
            handler: async ({ req, res, state, params }) => {
                await requireSession(req);
                respondJson(req, res, 200, {
                    environment: params.environment,
                    pointers: pointersForEnvironment(state, params.environment),
                });
            },
        },
        {
            method: "GET",
            path: "/api/environments/:environment/pointers/:projectId",
            handler: async ({ req, res, state, params }) => {
                await requireSession(req);
                const pointer = findPointerRecord(
                    state,
                    params.environment,
                    params.projectId,
                );
                if (!pointer) {
                    throw new HttpError(404, "Release pointer was not found.");
                }
                respondJson(req, res, 200, pointer);
            },
        },
        {
            method: "PUT",
            path: "/api/environments/:environment/pointers/:projectId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Release pointer write payload must be an object.",
                    );
                }
                const context = releaseContext();
                const result = requireResult(
                    promoteProjectRelease({
                        state,
                        registry: context.registry,
                        inventory: context.inventory,
                        hostProfile: context.hostProfile,
                        workspaceRoot: context.workspaceRoot,
                        environment: params.environment,
                        projectId: params.projectId,
                        releaseId: body["releaseId"],
                        expectedRevision: body["expectedRevision"],
                        reason: isNonEmptyString(body["reason"])
                            ? body["reason"]
                            : undefined,
                        session,
                        nowIso: DateService.nowISO(),
                    }),
                );
                await store.save();
                respondJson(req, res, 200, {
                    pointer: result.pointer,
                    catalogueRevision: result.catalogue.catalogueRevision,
                    audit: result.auditEntry,
                });
            },
        },
        {
            method: "POST",
            path: "/api/environments/:environment/pointers/:projectId/rollback",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Release rollback payload must be an object.",
                    );
                }
                const context = releaseContext();
                const result = requireResult(
                    rollbackProjectRelease({
                        state,
                        registry: context.registry,
                        inventory: context.inventory,
                        hostProfile: context.hostProfile,
                        workspaceRoot: context.workspaceRoot,
                        environment: params.environment,
                        projectId: params.projectId,
                        expectedRevision: body["expectedRevision"],
                        failedReleaseId: isNonEmptyString(
                            body["failedReleaseId"],
                        )
                            ? body["failedReleaseId"]
                            : undefined,
                        reason: isNonEmptyString(body["reason"])
                            ? body["reason"]
                            : undefined,
                        session,
                        nowIso: DateService.nowISO(),
                    }),
                );
                await store.save();
                respondJson(req, res, 200, {
                    pointer: result.pointer,
                    catalogueRevision: result.catalogue.catalogueRevision,
                    audit: result.auditEntry,
                });
            },
        },
        {
            method: "GET",
            path: "/api/environments/:environment/disabled-widgets",
            handler: async ({ req, res, state, params }) => {
                await requireSession(req);
                const entries = disabledWidgetEntries(state).filter(
                    (entry) => entry.environment === params.environment,
                );
                respondJson(req, res, 200, {
                    environment: params.environment,
                    entries,
                });
            },
        },
        {
            method: "PUT",
            path: "/api/environments/:environment/disabled-widgets/:widgetType",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Widget availability payload must be an object.",
                    );
                }
                const context = releaseContext();
                const result = requireResult(
                    setWidgetDisabled({
                        state,
                        registry: context.registry,
                        hostProfile: context.hostProfile,
                        environment: params.environment,
                        widgetType: params.widgetType,
                        disabled: body["disabled"],
                        expectedCatalogueRevision:
                            body["expectedCatalogueRevision"],
                        reason: body["reason"],
                        session,
                        nowIso: DateService.nowISO(),
                    }),
                );
                await store.save();
                const entries = disabledWidgetEntries(state).filter(
                    (entry) => entry.environment === params.environment,
                );
                respondJson(req, res, 200, {
                    catalogueRevision: result.catalogue.catalogueRevision,
                    disabledWidgets: entries,
                    audit: result.auditEntry,
                });
            },
        },
        {
            method: "GET",
            path: "/api/catalogues/:environment",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                const snapshot = catalogueSnapshotFor(
                    state,
                    params.environment,
                );
                if (!isRecord(snapshot)) {
                    throw new HttpError(
                        404,
                        `Catalogue snapshot "${params.environment}" was not found.`,
                    );
                }
                respondJson(
                    req,
                    res,
                    200,
                    filterCatalogueForSession(snapshot, {
                        apps: getCatalogApps(state),
                        session,
                    }),
                );
            },
        },
    ];
}
