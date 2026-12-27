import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWidgetCatalogue } from "../../projects/widget-inventory.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { findCompositionDefinition } from "../composition-state.mjs";
import { visibleCompositionDefinition } from "./composition-visibility.mjs";
import { HttpError, readJsonBody } from "../http/http.mjs";

export function compositionContext() {
    try {
        return {
            catalogue: loadWidgetCatalogue(),
            registry: loadProjectRegistry(),
        };
    } catch (error) {
        throw new HttpError(
            500,
            error instanceof Error
                ? error.message
                : "The candidate widget catalogue is invalid.",
        );
    }
}

export function requireCompositionResult(result) {
    if (!result.ok) {
        throw new HttpError(result.status, result.error, result.errors ?? []);
    }
    return result;
}

export function searchQueryFromRequest(req) {
    const { searchParams } = new URL(req.url ?? "/", "http://localhost");
    return {
        q: searchParams.get("q") ?? searchParams.get("query") ?? undefined,
        domainId:
            searchParams.get("domainId") ??
            searchParams.get("domain") ??
            undefined,
        projectId:
            searchParams.get("projectId") ??
            searchParams.get("project") ??
            undefined,
        publishes: searchParams.get("publishes") ?? undefined,
        subscribes: searchParams.get("subscribes") ?? undefined,
        available: searchParams.get("available") ?? undefined,
    };
}

export async function readCompositionPayload(req, message) {
    const body = await readJsonBody(req);
    if (!isRecord(body)) {
        throw new HttpError(400, message);
    }
    return body;
}

export function requireCatalogueSnapshot(state, environment) {
    const snapshot = state.catalogues?.snapshots?.[environment];
    if (!isRecord(snapshot)) {
        throw new HttpError(
            404,
            `Catalogue snapshot "${environment}" was not found.`,
        );
    }
    return snapshot;
}

export function requireVisibleCompositionDefinition(state, session, workflowId) {
    const definition = findCompositionDefinition(state, workflowId);
    const visible = definition
        ? visibleCompositionDefinition(session, definition)
        : undefined;
    if (!visible) {
        throw new HttpError(
            404,
            `Composition "${workflowId}" was not found.`,
        );
    }
    return visible;
}
