import { DateService } from "../../date-service.mjs";
import { pruneAccessPoliciesForRemoval } from "../auth/access-policy.mjs";
import {
    appWorkspaceId,
    normalizeWorkspaceInput,
    toKebabCase,
    uniqueWorkspaceKey,
} from "../catalog.mjs";
import {
    findApp,
    findWorkspace,
    pruneUserStateForRemoval,
    requireCapability,
} from "./catalog-route-helpers.mjs";
import { HttpError, readJsonBody, respondJson } from "../http/http.mjs";

const WORKSPACE_CAPABILITY_MESSAGE =
    "Managing workspaces requires the workspace-admin role.";

export function createCatalogWorkspaceRoutes({ store, requireSession }) {
    return [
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
                workspace.layoutMode = input.layoutMode;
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
                const workspaceIds = [appWorkspaceId(app.id, workspace.key)];
                pruneUserStateForRemoval(state, { workspaceIds });
                pruneAccessPoliciesForRemoval(state, { workspaceIds });
                await store.save();
                respondJson(req, res, 200, { ok: true });
            },
        },
    ];
}
