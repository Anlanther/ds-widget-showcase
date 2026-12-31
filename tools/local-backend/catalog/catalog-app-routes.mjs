import { randomUUID } from "node:crypto";
import { DateService } from "../../date-service.mjs";
import { pruneAccessPoliciesForRemoval } from "../auth/access-policy.mjs";
import {
    appWorkspaceId,
    createDefaultWorkspace,
    normalizeAppInput,
    uniqueSlug,
} from "../catalog.mjs";
import {
    findApp,
    getCatalog,
    pruneUserStateForRemoval,
    requireCapability,
    visibleCatalogApps,
} from "./catalog-route-helpers.mjs";
import { HttpError, readJsonBody, respondJson } from "../http/http.mjs";

const APP_CAPABILITY_MESSAGE =
    "Managing apps requires the workspace-admin role.";

export function createCatalogAppRoutes({ store, requireSession }) {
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
                const workspaceIds = removed.workspaces.map((workspace) =>
                    appWorkspaceId(removed.id, workspace.key),
                );
                pruneUserStateForRemoval(state, {
                    appId: removed.id,
                    workspaceIds,
                });
                pruneAccessPoliciesForRemoval(state, {
                    appId: removed.id,
                    workspaceIds,
                });
                await store.save();
                respondJson(req, res, 200, { ok: true });
            },
        },
    ];
}
