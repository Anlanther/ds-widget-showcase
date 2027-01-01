import { createAppCategoryRoutes } from "./category-routes.mjs";
import { createCatalogAppRoutes } from "./app-routes.mjs";
import { createCatalogWorkspaceRoutes } from "./workspace-routes.mjs";

export function createCatalogRoutes(options) {
    return [
        ...createAppCategoryRoutes(options),
        ...createCatalogAppRoutes(options),
        ...createCatalogWorkspaceRoutes(options),
    ];
}
