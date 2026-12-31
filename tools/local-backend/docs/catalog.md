# Catalog Directory

The `catalog/` directory owns the shared app and workspace catalog, canonical app categories, project summaries and catalog payload normalization for the local backend.

## Purpose

- Seed, validate, normalize and persist the shared catalog of apps and their workspaces.
- Load the canonical app category registry and map legacy stored categories to canonical labels or the default category.
- Serve authenticated catalog routes with capability checks, visibility filtering and cascade cleanup of per-user state.
- Expose project summaries with per-session workflow maintainer flags.

## Modules

- [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs) creates the seeded catalog record.
- [catalog-category-registry.mjs](../catalog/catalog-category-registry.mjs) loads the canonical category registry and canonicalizes stored categories.
- [catalog-values.mjs](../catalog/catalog-values.mjs) provides icon tone and layout checks, kebab-case slugs, unique keys, app workspace IDs and default workspace creation.
- [catalog-input-normalizers.mjs](../catalog/catalog-input-normalizers.mjs) validates and normalizes app and workspace create and update payloads.
- [catalog-stored-normalizers.mjs](../catalog/catalog-stored-normalizers.mjs) normalizes stored apps and workspaces, including legacy stored categories.
- [catalog-route-helpers.mjs](../catalog/catalog-route-helpers.mjs) provides capability checks, catalog lookups, visibility filtering and per-user state pruning helpers.
- [catalog-app-routes.mjs](../catalog/catalog-app-routes.mjs) serves `GET` and `POST /api/apps` and `PUT` and `DELETE /api/apps/:appId`.
- [catalog-workspace-routes.mjs](../catalog/catalog-workspace-routes.mjs) serves `POST /api/apps/:appId/workspaces` and `PUT` and `DELETE /api/apps/:appId/workspaces/:workspaceKey`.
- [catalog-routes.mjs](../catalog/catalog-routes.mjs) composes the app and workspace catalog route tables.
- [app-category-routes.mjs](../catalog/app-category-routes.mjs) serves `GET /api/app-categories`.
- [project-routes.mjs](../catalog/project-routes.mjs) serves `GET /api/projects` with per-session workflow maintainer flags.

## Tests

- [app-categories.test.mjs](../catalog/app-categories.test.mjs) covers the category route and category canonicalization.
- [catalog-values.test.mjs](../catalog/catalog-values.test.mjs) covers slug, workspace key and default workspace helpers.
- [catalog-input-normalizers.test.mjs](../catalog/catalog-input-normalizers.test.mjs) covers app and workspace payload validation.
- [catalog-stored-normalizers.test.mjs](../catalog/catalog-stored-normalizers.test.mjs) covers stored catalog normalization.

## Boundaries

- The package-root facade [catalog.mjs](../catalog.mjs) preserves the catalog module public exports.
- Catalog modules depend on [http](../http/http.mjs), [auth](./auth.md), [composition-state.mjs](../composition-state.mjs) and [state/state-store.mjs](../state/state-store.mjs).
- Catalog data is persisted through the state store and read by composition and release modules.
