import { createReleaseAuthoringHandlers } from "./release-authoring-handlers.mjs";
import { createReleaseQueryHandlers } from "./release-query-handlers.mjs";

export function createReleaseRoutes({ store, requireSession }) {
    const queries = createReleaseQueryHandlers({ requireSession });
    const authoring = createReleaseAuthoringHandlers({
        store,
        requireSession,
    });
    return [
        {
            method: "GET",
            path: "/api/releases",
            handler: queries.listReleases,
        },
        {
            method: "GET",
            path: "/api/releases/audit",
            handler: queries.listReleaseAudit,
        },
        {
            method: "GET",
            path: "/api/releases/:projectId/:releaseId",
            handler: queries.getReleaseDescriptor,
        },
        {
            method: "POST",
            path: "/api/releases",
            handler: authoring.registerRelease,
        },
        {
            method: "GET",
            path: "/api/environments/:environment/pointers",
            handler: queries.listEnvironmentPointers,
        },
        {
            method: "GET",
            path: "/api/environments/:environment/pointers/:projectId",
            handler: queries.getEnvironmentPointer,
        },
        {
            method: "PUT",
            path: "/api/environments/:environment/pointers/:projectId",
            handler: authoring.promotePointer,
        },
        {
            method: "POST",
            path: "/api/environments/:environment/pointers/:projectId/rollback",
            handler: authoring.rollbackPointer,
        },
        {
            method: "GET",
            path: "/api/environments/:environment/disabled-widgets",
            handler: queries.listDisabledWidgets,
        },
        {
            method: "PUT",
            path: "/api/environments/:environment/disabled-widgets/:widgetType",
            handler: authoring.setWidgetAvailability,
        },
        {
            method: "GET",
            path: "/api/catalogues/:environment",
            handler: queries.getEnvironmentCatalogue,
        },
    ];
}
