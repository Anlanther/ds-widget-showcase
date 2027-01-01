# Admin App Management

This document covers admin app creation, editing, deletion, catalog mutations, and canonical category selection.
Directory display, search, and cards live in [apps-directory.md](./apps-directory.md), and favourites and suggestions live in [my-apps.md](./my-apps.md).

## Admin app management

The Apps directory offers app creation, editing, and deletion only when `AccessService.canManageApps()` is true, which the backend grants to the `workspace-admin` role through the `manageApps` capability.
The `New app` button opens [app-editor-dialog.ts](../src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts) in create mode, and the edit action on a card opens the same dialog in edit mode.
The dialog collects a required name of up to 40 characters plus a description of up to 80 characters, category, tags, icon, and icon tone, and the Apps directory calls `AppCatalogStore.createApp()` or `updateApp()` from the `saved` output.
The editor prevents creating or saving apps whose name or description exceeds those limits.
The category field is a `ds-select` backed by the canonical registry loaded from `GET /api/app-categories`, defaults to `General`, and prevents arbitrary category values; see [app-categories.md](../../../configuration/docs/app-categories.md).
Catalog mutations are queued and applied from validated server responses, and the page shows `apps-load-error` and `apps-save-error` banners when catalog loading or saving fails.
Creating an app lets the backend assign a unique stable slug from the name and automatically creates a default `workspace` workspace copied from the app details; editing an app updates its metadata without changing its slug or workspaces.
The delete action on a card opens a confirmation dialog, and confirming calls `UserAppsStore.removeFavourite()` and `AppCatalogStore.deleteApp()`.
Deleting an app removes its workspaces and prunes every user's favourite ID, channel selection, workspace widget layout, and widget state for that app through backend cascade cleanup; derived shell tabs drop the deleted app automatically and shell catalog cleanup removes app-level state for the deleted app.
The catalog store exposes `loading`, `loadError`, `saveError`, and `saving` signals plus `createApp`, `updateApp`, `deleteApp`, `createWorkspace`, `updateWorkspace`, `deleteWorkspace`, and `reload` intent methods.
App cards and the workspace sidebar expose access editing when `AccessService.canManageAccess()` is true; the access dialog edits persisted app or workspace visibility, read-only, lock, audience, and reason rules through `AccessPolicyStore`. App access opens from the app card access action and workspace access opens from the workspace sidebar access action, not from the edit app dialog.

## Related code

- [app-editor-dialog.ts](../src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts) - create and edit app form dialog with `appedit-*` test IDs.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) - app card edit and delete actions.
- [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts) - `CatalogApp`, `CatalogWorkspace`, and editor value models.
- [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) and [app-catalog.persistence.ts](../src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) - route-scoped shared catalog state, admin intent methods, and validated `/api/apps` reads and mutations.
- [app-categories.store.ts](../src/app/features/apps/state/app-categories/app-categories.store.ts), [app-categories.persistence.ts](../src/app/features/apps/state/app-categories/app-categories.persistence.ts), and [app-category.model.ts](../src/app/features/apps/models/app-category.model.ts) - canonical category registry state, persistence, fallback registry, and category-to-accent resolution.
- [app-catalog.spec.ts](../../../tests/catalog/app-catalog.spec.ts) - admin app and workspace CRUD and non-admin enforcement coverage.
- [local-backend.md](../../../tools/local-backend/docs/local-backend.md), [app-categories.md](../../../configuration/docs/app-categories.md), [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md), and [auth-and-access.md](./auth-and-access.md) - catalog endpoints and seeding, category registry, shared catalog decisions, and capability checks.
