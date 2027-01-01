import { HttpError, readJsonBody, respondJson } from "../../http/http.mjs";
import {
    normalizeAppChannels,
    normalizePreferences,
    normalizeUserApps,
} from "../../normalizers/user.mjs";
import {
    normalizeWidgetCollapse,
    normalizeWidgetState,
} from "../../normalizers/widgets.mjs";
import { normalizeWorkspaceWidgets } from "../../normalizers/workspace-widgets.mjs";
import { getUserState } from "../../state/store.mjs";

const RESOURCES = [
    {
        field: "preferences",
        path: "/api/me/preferences",
        normalize: normalizePreferences,
    },
    {
        field: "workspaceWidgets",
        path: "/api/me/workspace-widgets",
        normalize: normalizeWorkspaceWidgets,
        capability: "manageWidgets",
        deniedMessage:
            "Managing workspace widgets requires the workspace-admin role.",
    },

    {
        field: "appChannels",
        path: "/api/me/app-channels",
        normalize: normalizeAppChannels,
        capability: "switchAppChannel",
        deniedMessage:
            "Switching app channels requires the workspace-admin role.",
    },
    {
        field: "widgetState",
        path: "/api/me/widget-state",
        normalize: normalizeWidgetState,
    },
    {
        field: "widgetCollapse",
        path: "/api/me/widget-collapse",
        normalize: normalizeWidgetCollapse,
    },
    {
        field: "userApps",
        path: "/api/me/apps",
        normalize: normalizeUserApps,
    },
];

function editUserField(store, state, session, field, value) {
    getUserState(state, session.user.id)[field] = value;
    return store.save();
}

export function createUserRoutes({ store, requireSession }) {
    const routes = [];
    for (const resource of RESOURCES) {
        routes.push({
            method: "GET",
            path: resource.path,
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                respondJson(
                    req,
                    res,
                    200,
                    getUserState(state, session.user.id)[resource.field],
                );
            },
        });
        routes.push({
            method: "PUT",
            path: resource.path,
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                if (
                    resource.capability &&
                    !session.capabilities?.[resource.capability]
                ) {
                    throw new HttpError(403, resource.deniedMessage);
                }
                const value = resource.normalize(await readJsonBody(req));
                await editUserField(
                    store,
                    state,
                    session,
                    resource.field,
                    value,
                );
                respondJson(req, res, 200, value);
            },
        });
    }
    return routes;
}
