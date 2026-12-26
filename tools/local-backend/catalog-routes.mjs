import { createCatalogAppRoutes } from "./catalog-app-routes.mjs";
import { createCatalogWorkspaceRoutes } from "./catalog-workspace-routes.mjs";

export function createCatalogRoutes(options) {
    return [
        ...createCatalogAppRoutes(options),
        ...createCatalogWorkspaceRoutes(options),
    ];
}
