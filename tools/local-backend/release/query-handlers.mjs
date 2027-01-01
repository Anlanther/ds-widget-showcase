import {
    auditEntriesFromState,
    catalogueSnapshotFor,
    findPointerRecord,
    pointersForEnvironment,
    releaseDescriptorsFromState,
} from "../../releases/release-state.mjs";
import { findReleaseDescriptor } from "../../releases/release-validation.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { getCatalog } from "../catalog/route-helpers.mjs";
import { HttpError, respondJson } from "../http/http.mjs";
import { disabledWidgetsInEnvironment } from "./route-helpers.mjs";

function combineDecision(levels) {
    for (const level of ["hidden", "locked", "readOnly"]) {
        if (levels.includes(level)) {
            return level;
        }
    }
    return "visible";
}

function decisionLevel(access, id) {
    const decision = isRecord(access) ? access[id] : undefined;
    return isRecord(decision) && typeof decision["level"] === "string"
        ? decision["level"]
        : "visible";
}

function widgetVisibilityForSession(session, apps, widgetType) {
    const decisions = [
        decisionLevel(session.access?.globalWidgets, widgetType),
    ];
    for (const app of apps ?? []) {
        for (const workspace of app.workspaces ?? []) {
            if (!(workspace.widgetTypes ?? []).includes(widgetType)) {
                continue;
            }
            const workspaceId = `app:${app.id}:${workspace.key}`;
            const appLevel = decisionLevel(session.access?.apps, app.id);
            const workspaceLevel = decisionLevel(
                session.access?.workspaces,
                workspaceId,
            );
            const widgetDecisions = isRecord(session.access?.widgets)
                ? session.access.widgets[workspaceId]
                : undefined;
            const widgetLevel = decisionLevel(widgetDecisions, widgetType);
            decisions.push(
                combineDecision([appLevel, workspaceLevel, widgetLevel]),
            );
        }
    }
    if (decisions.length === 0) {
        return "visible";
    }
    return combineDecision(decisions);
}

function filterCatalogueForSession(snapshot, { apps, session }) {
    if (!isRecord(snapshot) || !Array.isArray(snapshot["entries"])) {
        return snapshot;
    }
    const entries = snapshot["entries"].filter(
        (entry) =>
            widgetVisibilityForSession(session, apps, entry["widgetType"]) !==
            "hidden",
    );
    return { ...snapshot, entries };
}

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
                apps: getCatalog(state).apps,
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
