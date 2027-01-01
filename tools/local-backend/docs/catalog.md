# Catalog Directory

The `catalog/` directory owns the shared app and workspace catalog, canonical app categories, project summaries and catalog payload normalization for the local backend.

## Purpose

- Seed, validate, normalize and persist the shared catalog of apps and their workspaces.
- Load the canonical app category registry and map legacy stored categories to canonical labels or the default category.
- Serve authenticated catalog routes with capability checks, visibility filtering and cascade cleanup of per-user state.

## Modules

- [seed.mjs](../catalog/seed.mjs) creates the seeded catalog record from reviewed configuration apps.
- [values.mjs](../catalog/values.mjs) loads the canonical category registry, canonicalizes stored categories and provides icon tone and layout checks, kebab-case slugs, unique keys, app workspace IDs and default workspace creation.
- [normalizers.mjs](../catalog/normalizers.mjs) validates and normalizes app and workspace input payloads and stored apps and workspaces.
- [route-helpers.mjs](../catalog/route-helpers.mjs) provides capability checks, catalog lookups, visibility filtering and per-user state pruning helpers.
- [app-routes.mjs](../catalog/app-routes.mjs) serves `GET` and `POST /api/apps` and `PUT` and `DELETE /api/apps/:appId`.
- [workspace-routes.mjs](../catalog/workspace-routes.mjs) serves `POST /api/apps/:appId/workspaces` and `PUT` and `DELETE /api/apps/:appId/workspaces/:workspaceKey`.
- [category-routes.mjs](../catalog/category-routes.mjs) serves `GET /api/app-categories`.
- [routes.mjs](../catalog/routes.mjs) composes the category, app and workspace catalog route tables.

## Tests

- [app-categories.test.mjs](../catalog/app-categories.test.mjs) covers the category route and category canonicalization.
- [values.test.mjs](../catalog/values.test.mjs) covers slug, workspace key and default workspace helpers.
- [input-normalizers.test.mjs](../catalog/input-normalizers.test.mjs) covers app and workspace payload validation.
- [stored-normalizers.test.mjs](../catalog/stored-normalizers.test.mjs) covers stored catalog normalization.

## Boundaries

- The package-root facade [catalog.mjs](../catalog.mjs) preserves the catalog module public exports.
- Catalog modules depend on [http](../http/http.mjs), [auth](./auth.md) and [state/store.mjs](../state/store.mjs).
- Catalog data is persisted through the state store and read by release modules.
