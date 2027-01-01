import { isRecord } from "../../shared/validation/validation.mjs";
import { appWorkspaceId } from "../catalog.mjs";
import { HttpError } from "../http/http.mjs";

export function requireCapability(session, capability, deniedMessage) {
    if (!session.capabilities?.[capability]) {
        throw new HttpError(403, deniedMessage);
    }
}

export function getCatalog(state) {
    if (!isRecord(state.catalog) || !Array.isArray(state.catalog["apps"])) {
        state.catalog = { seeded: true, apps: [] };
    }
    return state.catalog;
}

export function findApp(state, appId) {
    const app = getCatalog(state).apps.find((item) => item.id === appId);
    if (!app) {
        throw new HttpError(404, `App "${appId}" was not found.`);
    }
    return app;
}

export function findWorkspace(app, workspaceKey) {
    const workspace = app.workspaces.find((item) => item.key === workspaceKey);
    if (!workspace) {
        throw new HttpError(
            404,
            `Workspace "${workspaceKey}" was not found in app "${app.id}".`,
        );
    }
    return workspace;
}

export function visibleCatalogApps(session, apps) {
    const access = isRecord(session.access) ? session.access : {};
    const appDecisions = isRecord(access["apps"]) ? access["apps"] : {};
    const workspaceDecisions = isRecord(access["workspaces"])
        ? access["workspaces"]
        : {};
    return apps.flatMap((app) => {
        const appDecision = appDecisions[app.id];
        if (isRecord(appDecision) && appDecision["level"] === "hidden") {
            return [];
        }
        const workspaces = app.workspaces.filter((workspace) => {
            const decision =
                workspaceDecisions[appWorkspaceId(app.id, workspace.key)];
            return !(isRecord(decision) && decision["level"] === "hidden");
        });
        if (workspaces.length === 0 && app.workspaces.length > 0) {
            return [];
        }
        return [{ ...app, workspaces }];
    });
}

export function pruneUserStateForRemoval(state, { appId, workspaceIds }) {
    const encodedAppId = appId ? encodeURIComponent(appId) : undefined;
    const encodedWorkspaceIds = new Set(
        workspaceIds.map((workspaceId) => encodeURIComponent(workspaceId)),
    );
    if (!isRecord(state.users)) {
        return;
    }
    for (const userState of Object.values(state.users)) {
        if (!isRecord(userState)) {
            continue;
        }
        if (appId) {
            const userApps = userState["userApps"];
            if (
                isRecord(userApps) &&
                Array.isArray(userApps["favouriteAppIds"])
            ) {
                userApps["favouriteAppIds"] = userApps[
                    "favouriteAppIds"
                ].filter((id) => id !== appId);
            }
            const appChannels = userState["appChannels"];
            if (isRecord(appChannels)) {
                delete appChannels[appId];
            }
        }
        for (const workspaceId of workspaceIds) {
            const workspaceWidgets = userState["workspaceWidgets"];
            if (isRecord(workspaceWidgets)) {
                delete workspaceWidgets[workspaceId];
            }
            const workspaceMetadata = userState["workspaceMetadata"];
            if (isRecord(workspaceMetadata)) {
                delete workspaceMetadata[workspaceId];
            }
        }
        const widgetState = userState["widgetState"];
        if (isRecord(widgetState)) {
            for (const key of Object.keys(widgetState)) {
                const [appSegment, workspaceSegment] = key.split(":");
                if (
                    (encodedAppId && appSegment === encodedAppId) ||
                    (workspaceSegment &&
                        encodedWorkspaceIds.has(workspaceSegment))
                ) {
                    delete widgetState[key];
                }
            }
        }
    }
}
