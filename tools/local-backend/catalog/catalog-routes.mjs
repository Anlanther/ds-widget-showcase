import { createAppCategoryRoutes } from "./app-category-routes.mjs";
import { createCatalogAppRoutes } from "./catalog-app-routes.mjs";
import { createCatalogWorkspaceRoutes } from "./catalog-workspace-routes.mjs";

export function createCatalogRoutes(options) {
    return [
        ...createAppCategoryRoutes(options),
        ...createCatalogAppRoutes(options),
        ...createCatalogWorkspaceRoutes(options),
    ];
}
