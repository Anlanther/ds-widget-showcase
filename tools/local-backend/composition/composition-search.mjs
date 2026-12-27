import { filterCatalogueForSession } from "../../releases/records/catalogue.mjs";
import { isNonEmptyString } from "../../shared/validation/validation.mjs";

function normalizeQuery(value) {
    return isNonEmptyString(value) ? value.trim() : "";
}

function searchHaystack(entry, domainId) {
    const metadata = entry.metadata ?? {};
    return [
        entry.widgetType,
        entry.container,
        entry.projectId,
        domainId ?? "",
        entry.releaseId,
        entry.version,
        metadata.name,
        metadata.description,
        metadata.category,
        ...(metadata.tags ?? []),
        ...(metadata.publishes ?? []),
        ...(metadata.subscribes ?? []),
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
}

export function searchCatalogue({
    snapshot,
    apps,
    session,
    registry,
    query = {},
}) {
    const filtered = filterCatalogueForSession(snapshot, { apps, session });
    const entries = Array.isArray(filtered?.entries) ? filtered.entries : [];
    const term = normalizeQuery(query["q"] ?? query["query"]);
    const tokens = term.toLowerCase().split(/\s+/).filter(Boolean);
    const domainFilter = normalizeQuery(query["domainId"] ?? query["domain"]);
    const projectFilter = normalizeQuery(
        query["projectId"] ?? query["project"],
    );
    const publishesFilter = normalizeQuery(query["publishes"]);
    const subscribesFilter = normalizeQuery(query["subscribes"]);
    const availability = normalizeQuery(query["available"]);
    const results = entries
        .map((entry) => {
            const domainId = registry?.get?.(entry.projectId)?.domainId;
            return {
                ...entry,
                ...(domainId ? { domainId } : {}),
                available: entry.disabled !== true,
            };
        })
        .filter((entry) => {
            if (domainFilter && entry.domainId !== domainFilter) {
                return false;
            }
            if (projectFilter && entry.projectId !== projectFilter) {
                return false;
            }
            const metadata = entry.metadata ?? {};
            if (
                publishesFilter &&
                !(metadata.publishes ?? []).includes(publishesFilter)
            ) {
                return false;
            }
            if (
                subscribesFilter &&
                !(metadata.subscribes ?? []).includes(subscribesFilter)
            ) {
                return false;
            }
            if (availability === "true" && entry.disabled === true) {
                return false;
            }
            if (availability === "false" && entry.disabled !== true) {
                return false;
            }
            if (tokens.length === 0) {
                return true;
            }
            const haystack = searchHaystack(entry, entry.domainId);
            return tokens.every((token) => haystack.includes(token));
        });
    return {
        environment: snapshot?.environment ?? null,
        catalogueRevision: snapshot?.catalogueRevision ?? null,
        query: term,
        total: results.length,
        entries: results,
    };
}
