import { filterCatalogueForSession } from "../../releases/records/catalogue.mjs";
import {
    auditEntriesFromState,
    catalogueSnapshotFor,
    findPointerRecord,
    pointersForEnvironment,
    releaseDescriptorsFromState,
} from "../../releases/release-state.mjs";
import { findReleaseDescriptor } from "../../releases/release-validation.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { getCatalogApps } from "../composition/composition-records.mjs";
import { HttpError, respondJson } from "../http/http.mjs";
import { disabledWidgetsInEnvironment } from "./release-route-helpers.mjs";

export function createReleaseQueryHandlers({ requireSession }) {
    async function listReleases({ req, res, state }) {
        await requireSession(req);
        respondJson(req, res, 200, releaseDescriptorsFromState(state));
    }

    async function listReleaseAudit({ req, res, state }) {
        await requireSession(req);
        respondJson(req, res, 200, auditEntriesFromState(state));
    }

    async function getReleaseDescriptor({ req, res, state, params }) {
        await requireSession(req);
        const descriptor = findReleaseDescriptor(
            releaseDescriptorsFromState(state),
            params.projectId,
            params.releaseId,
        );
        if (!descriptor) {
            throw new HttpError(404, "Release descriptor was not found.");
        }
        respondJson(req, res, 200, descriptor);
    }

    async function listEnvironmentPointers({ req, res, state, params }) {
        await requireSession(req);
        respondJson(req, res, 200, {
            environment: params.environment,
            pointers: pointersForEnvironment(state, params.environment),
        });
    }

    async function getEnvironmentPointer({ req, res, state, params }) {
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
    }

    async function listDisabledWidgets({ req, res, state, params }) {
        await requireSession(req);
        respondJson(req, res, 200, {
            environment: params.environment,
            entries: disabledWidgetsInEnvironment(state, params.environment),
        });
    }

    async function getEnvironmentCatalogue({ req, res, state, params }) {
        const session = await requireSession(req);
        const snapshot = catalogueSnapshotFor(state, params.environment);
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
    }

    return {
        listReleases,
        listReleaseAudit,
        getReleaseDescriptor,
        listEnvironmentPointers,
        getEnvironmentPointer,
        listDisabledWidgets,
        getEnvironmentCatalogue,
    };
}
