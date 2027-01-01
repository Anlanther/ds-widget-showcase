import { getAppCategoryRegistry } from "../catalog.mjs";
import { respondJson } from "../http/http.mjs";

export function createAppCategoryRoutes({ requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/app-categories",
            handler: async ({ req, res }) => {
                await requireSession(req);
                respondJson(req, res, 200, getAppCategoryRegistry());
            },
        },
    ];
}
