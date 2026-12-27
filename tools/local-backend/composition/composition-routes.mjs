import { createCompositionAuthoringHandlers } from "./composition-authoring-handlers.mjs";
import { createCompositionPublicationHandlers } from "./composition-publication-handlers.mjs";

export function createCompositionRoutes({ store, requireSession }) {
    const authoring = createCompositionAuthoringHandlers({
        store,
        requireSession,
    });
    const publications = createCompositionPublicationHandlers({
        store,
        requireSession,
    });
    return [
        {
            method: "GET",
            path: "/api/compositions",
            handler: authoring.listCompositions,
        },
        {
            method: "GET",
            path: "/api/compositions/:workflowId",
            handler: authoring.getComposition,
        },
        {
            method: "GET",
            path: "/api/compositions/:workflowId/export",
            handler: authoring.exportComposition,
        },
        {
            method: "PUT",
            path: "/api/compositions/:workflowId",
            handler: authoring.writeComposition,
        },
        {
            method: "POST",
            path: "/api/compositions/import",
            handler: authoring.importCompositionDocument,
        },
        {
            method: "GET",
            path: "/api/environments/:environment/compositions",
            handler: publications.listEnvironmentCompositions,
        },
        {
            method: "PUT",
            path: "/api/environments/:environment/compositions/:workflowId",
            handler: publications.publishCompositionToEnvironment,
        },
        {
            method: "GET",
            path: "/api/catalogues/:environment/search",
            handler: publications.searchEnvironmentCatalogue,
        },
    ];
}
