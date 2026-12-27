import { DateService } from "../../date-service.mjs";
import { getCatalogApps } from "./composition-records.mjs";
import {
    compositionContext,
    readCompositionPayload,
    requireCatalogueSnapshot,
    requireCompositionResult,
    searchQueryFromRequest,
} from "./composition-route-helpers.mjs";
import { searchCatalogue } from "./composition-search.mjs";
import {
    findCompositionDefinition,
    publicationsForEnvironment,
    publishComposition,
} from "../composition-state.mjs";
import { visibleCompositionDefinition } from "./composition-visibility.mjs";
import { respondJson } from "../http/http.mjs";

export function createCompositionPublicationHandlers({
    store,
    requireSession,
}) {
    async function listEnvironmentCompositions({ req, res, state, params }) {
        const session = await requireSession(req);
        const snapshot = requireCatalogueSnapshot(state, params.environment);
        const compositions = publicationsForEnvironment(
            state,
            params.environment,
        ).flatMap((publication) => {
            const definition = findCompositionDefinition(
                state,
                publication.workflowId,
            );
            if (!definition) {
                return [];
            }
            const visible = visibleCompositionDefinition(session, definition);
            return visible ? [{ ...visible, publication }] : [];
        });
        respondJson(req, res, 200, {
            environment: params.environment,
            catalogueRevision: snapshot.catalogueRevision,
            compositions,
        });
    }

    async function publishCompositionToEnvironment({ req, res, state, params }) {
        const session = await requireSession(req);
        const body = await readCompositionPayload(
            req,
            "Composition publish payload must be an object.",
        );
        const context = compositionContext();
        const dryRun = body["dryRun"] === true;
        const result = requireCompositionResult(
            publishComposition({
                state,
                registry: context.registry,
                environment: params.environment,
                workflowId: params.workflowId,
                expectedRevision: body["expectedRevision"],
                expectedPublicationRevision:
                    body["expectedPublicationRevision"],
                reason: body["reason"],
                session,
                nowIso: DateService.nowISO(),
                dryRun,
            }),
        );
        if (!dryRun) {
            await store.save();
        }
        respondJson(req, res, 200, {
            publication: result.publication,
            definition: result.definition,
            catalogueRevision: result.catalogueRevision,
            ...(dryRun ? { dryRun: true } : {}),
        });
    }

    async function searchEnvironmentCatalogue({ req, res, state, params }) {
        const session = await requireSession(req);
        const snapshot = requireCatalogueSnapshot(state, params.environment);
        const context = compositionContext();
        respondJson(
            req,
            res,
            200,
            searchCatalogue({
                snapshot,
                apps: getCatalogApps(state),
                session,
                registry: context.registry,
                query: searchQueryFromRequest(req),
            }),
        );
    }

    return {
        listEnvironmentCompositions,
        publishCompositionToEnvironment,
        searchEnvironmentCatalogue,
    };
}
