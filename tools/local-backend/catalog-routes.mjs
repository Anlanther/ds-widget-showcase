import { randomUUID } from "node:crypto";
import { DateService } from "../date-service.mjs";
import {
    appWorkspaceId,
    createDefaultWorkspace,
    isRecord,
    normalizeAppInput,
    normalizeWorkspaceInput,
    toKebabCase,
    uniqueSlug,
    uniqueWorkspaceKey,
} from "./catalog.mjs";
import { HttpError, readJsonBody, respondJson } from "./http.mjs";

const APP_CAPABILITY_MESSAGE =
    "Managing apps requires the workspace-admin role.";
const WORKSPACE_CAPABILITY_MESSAGE =
    "Managing workspaces requires the workspace-admin role.";

function requireCapability(session, capability, deniedMessage) {
    if (!session.capabilities?.[capability]) {
        throw new HttpError(403, deniedMessage);
    }
}

function getCatalog(state) {
    if (
        !isRecord(state.catalog) ||
        !Array.isArray(state.catalog["apps"])
    ) {
        state.catalog = { seeded: true, apps: [] };
    }
    return state.catalog;
}

function findApp(state, appId) {
    const app = getCatalog(state).apps.find((item) => item.id === appId);
    if (!app) {
        throw new HttpError(404, `App "${appId}" was not found.`);
    }
    return app;
}

function findWorkspace(app, workspaceKey) {
    const workspace = app.workspaces.find((item) => item.key === workspaceKey);
    if (!workspace) {
        throw new HttpError(
            404,
            `Workspace "${workspaceKey}" was not found in app "${app.id}".`,
        );
    }
    return workspace;
}

function visibleCatalogApps(session, apps) {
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
            return !(
                isRecord(decision) && decision["level"] === "hidden"
            );
        });
        return [{ ...app, workspaces }];
    });
}

function pruneUserStateForRemoval(state, { appId, workspaceIds }) {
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
            if (isRecord(userApps) && Array.isArray(userApps["favouriteAppIds"])) {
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

export function createCatalogRoutes({ store, requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/apps",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                const apps = getCatalog(state).apps;
                respondJson(req, res, 200, visibleCatalogApps(session, apps));
            },
        },
        {
            method: "POST",
            path: "/api/apps",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageApps",
                    APP_CAPABILITY_MESSAGE,
                );
                const input = normalizeAppInput(await readJsonBody(req));
                const catalog = getCatalog(state);
                const now = DateService.nowISO();
                const existingSlugs = new Set(
                    catalog.apps.map((app) => app.slug),
                );
                const app = {
                    id: `managed:${randomUUID()}`,
                    slug: uniqueSlug(input.name, existingSlugs),
                    name: input.name,
                    description: input.description,
                    category: input.category,
                    tags: input.tags,
                    icon: input.icon,
                    iconTone: input.iconTone,
                    origin: "managed",
                    workspaces: [
                        createDefaultWorkspace(
                            input.name,
                            input.icon,
                            input.description,
                            now,
                        ),
                    ],
                    createdAt: now,
                    updatedAt: now,
                };
                catalog.apps.push(app);
                await store.save();
                respondJson(req, res, 201, app);
            },
        },
        {
            method: "PUT",
            path: "/api/apps/:appId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageApps",
                    APP_CAPABILITY_MESSAGE,
                );
                const app = findApp(state, params.appId);
                const input = normalizeAppInput(await readJsonBody(req));
                app.name = input.name;
                app.description = input.description;
                app.category = input.category;
                app.tags = input.tags;
                app.icon = input.icon;
                app.iconTone = input.iconTone;
                app.updatedAt = DateService.nowISO();
                await store.save();
                respondJson(req, res, 200, app);
            },
        },
        {
            method: "DELETE",
            path: "/api/apps/:appId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageApps",
                    APP_CAPABILITY_MESSAGE,
                );
                const catalog = getCatalog(state);
                const appIndex = catalog.apps.findIndex(
                    (item) => item.id === params.appId,
                );
                if (appIndex < 0) {
                    throw new HttpError(
                        404,
                        `App "${params.appId}" was not found.`,
                    );
                }
                const [removed] = catalog.apps.splice(appIndex, 1);
                pruneUserStateForRemoval(state, {
                    appId: removed.id,
                    workspaceIds: removed.workspaces.map((workspace) =>
                        appWorkspaceId(removed.id, workspace.key),
                    ),
                });
                await store.save();
                respondJson(req, res, 200, { ok: true });
            },
        },
        {
            method: "POST",
            path: "/api/apps/:appId/workspaces",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageWorkspaces",
                    WORKSPACE_CAPABILITY_MESSAGE,
                );
                const app = findApp(state, params.appId);
                const input = normalizeWorkspaceInput(await readJsonBody(req));
                const now = DateService.nowISO();
                const key = uniqueWorkspaceKey(
                    toKebabCase(input.label),
                    new Set(app.workspaces.map((workspace) => workspace.key)),
                );
                const workspace = {
                    key,
                    ...input,
                    widgetTypes: [],
                    createdAt: now,
                    updatedAt: now,
                };
                app.workspaces.push(workspace);
                app.updatedAt = now;
                await store.save();
                respondJson(req, res, 201, workspace);
            },
        },
        {
            method: "PUT",
            path: "/api/apps/:appId/workspaces/:workspaceKey",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageWorkspaces",
                    WORKSPACE_CAPABILITY_MESSAGE,
                );
                const app = findApp(state, params.appId);
                const workspace = findWorkspace(app, params.workspaceKey);
                const input = normalizeWorkspaceInput(await readJsonBody(req));
                const now = DateService.nowISO();
                workspace.label = input.label;
                workspace.icon = input.icon;
                workspace.description = input.description;
                delete workspace.badge;
                delete workspace.badgeVariant;
                if (input.badge) {
                    workspace.badge = input.badge;
                    workspace.badgeVariant = input.badgeVariant ?? "neutral";
                }
                workspace.updatedAt = now;
                app.updatedAt = now;
                await store.save();
                respondJson(req, res, 200, workspace);
            },
        },
        {
            method: "DELETE",
            path: "/api/apps/:appId/workspaces/:workspaceKey",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageWorkspaces",
                    WORKSPACE_CAPABILITY_MESSAGE,
                );
                const app = findApp(state, params.appId);
                const workspace = findWorkspace(app, params.workspaceKey);
                if (app.workspaces.length <= 1) {
                    throw new HttpError(
                        409,
                        "An app must keep at least one workspace.",
                    );
                }
                app.workspaces = app.workspaces.filter(
                    (item) => item.key !== workspace.key,
                );
                app.updatedAt = DateService.nowISO();
                pruneUserStateForRemoval(state, {
                    workspaceIds: [
                        appWorkspaceId(app.id, workspace.key),
                    ],
                });
                await store.save();
                respondJson(req, res, 200, { ok: true });
            },
        },
    ];
}
