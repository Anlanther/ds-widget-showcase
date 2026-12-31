export function getCatalogApps(state) {
    return Array.isArray(state?.catalog?.apps) ? state.catalog.apps : [];
}
