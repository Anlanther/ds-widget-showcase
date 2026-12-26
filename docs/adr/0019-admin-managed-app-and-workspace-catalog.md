# ADR 0019: Admin-Managed App and Workspace Catalog

## Status

Accepted

## Date

2026-12-22

## Scope

- `showcase`
- `local-backend`
- `apps`
- `workspaces`
- `access-control`

## Context

Showcase previously defined its apps and workspaces in client-side static constants, while users could create personal apps and override workspace metadata per user through `/api/me/workspace-metadata`.
The user asked for create, read, update, and delete capabilities for apps and workspaces that persist to the backend, available only to admins.
Static definitions conflicted with that requirement: workspace names, icons, descriptions, and badges could differ per user instead of being shared catalog data, created apps lived only in their owner's user state and could not carry shared workspaces, and access decisions and host command targets had to merge several sources to reconstruct the app and workspace list.
The state-management decision in [ADR 0010](./0010-state-management-persistence-and-debugging.md) put persisted state in the local backend and separated per-user state from shared runtime state, and the access decision in [ADR 0011](./0011-authentication-access-and-roles.md) made capabilities backend-authoritative and forbade role or group checks in components.
Apps and workspaces are shared resources read by every signed-in user and mutated only by admins, so they belong to a backend-owned shared catalog rather than per-user state or client constants.
The catalog also had to preserve existing app routes, workspace IDs, widget placements, favourites, channel selections, widget instances, and widget state snapshots.

## Decision

### Backend-owned shared catalog

- Store the shared app catalog in backend state at `state.catalog` as `{ seeded, apps }`, with each app owning its nested `workspaces`, and seed it from [app-catalog.seed.mjs](../../tools/local-backend/app-catalog.seed.mjs).
- Seed the former static built-in apps as catalog records with stable IDs `builtin:interopability-test`, `builtin:console-lab`, and `builtin:orders`, `origin: "builtin"`, and their existing workspace keys and `widgetTypes` placements.
- Create new admin-managed apps with IDs `managed:<uuid>` and `origin: "managed"`, and create a default workspace with key `workspace` copied from the new app name, icon, and description.
- Generate unique app slugs with `uniqueSlug()` and unique workspace keys with `uniqueWorkspaceKey()` in [catalog.mjs](../../tools/local-backend/catalog.mjs), and keep slugs and workspace keys immutable after creation so routes, workspace IDs, access rules, and state keys stay stable.
- Keep only per-user state in each user record: preferences, workspace widgets, app favourites, app channel selections, and widget state snapshots.
- Remove per-user workspace metadata overrides and created-app storage from `/api/me/apps`, and migrate legacy `userApps.createdApps` and `userApps.workspaceMetadata` into the shared catalog during backend state normalization and save the migrated state.
- Preserve legacy `created:<uuid>` app IDs when migrating created apps, and keep `AccessService.appDecision()` returning visible for legacy `created:` IDs so existing favourites and links remain valid.

### Catalog API and capabilities

- Add authenticated catalog routes in [catalog-routes.mjs](../../tools/local-backend/catalog-routes.mjs) for `/api/apps` and `/api/apps/:appId/workspaces` resource CRUD.
- Return visible apps from `GET /api/apps`, omitting apps and workspaces that resolve to `hidden` for the session and leaving locked items for client decoration.
- Require the `manageApps` capability for `POST /api/apps`, `PUT /api/apps/:appId`, and `DELETE /api/apps/:appId`, and the `manageWorkspaces` capability for `POST /api/apps/:appId/workspaces`, `PUT /api/apps/:appId/workspaces/:workspaceKey`, and `DELETE /api/apps/:appId/workspaces/:workspaceKey`.
- Return HTTP `401` when unauthenticated, `403` when the capability is missing, `404` when the app or workspace does not exist, `400` when the payload or ID is invalid, and `409` when deleting the last workspace of an app.
- Cascade app deletion across workspaces in the backend and prune every user's matching favourite app ID, app channel selection, workspace widget map entry, legacy workspace metadata entry, and widget state snapshot key.
- Replace the `editWorkspaceMetadata` capability with `manageWorkspaces` and add `manageApps`, so `workspace-admin` grants `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel` while the member and viewer roles receive none.
- Seed the catalog on first load and reseed it on `POST /api/dev/reset`, while deleting the state file and restarting the backend resets the catalog to its seeded apps.

### Showcase catalog state and UI

- Add the route-scoped `AppCatalogStore` in [app-catalog.store.ts](../../apps/showcase/src/app/features/apps/state/app-catalog/app-catalog.store.ts), with [app-catalog.persistence.ts](../../apps/showcase/src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) validating `/api/apps` responses and serializing catalog requests.
- Load the catalog with `rxResource()`, serialize mutations through `concatMap` in submission order, apply validated server responses to the local catalog, and expose readonly `apps`, `cards`, `loaded`, `loading`, `loadError`, `saveError`, and `saving` signals plus intent methods `createApp`, `updateApp`, `deleteApp`, `createWorkspace`, `updateWorkspace`, `deleteWorkspace`, and `reload`.
- Keep `UserAppsStore` responsible only for per-user favourites through `toggleFavourite`, `removeFavourite`, `GET /api/me/apps`, and `PUT /api/me/apps`.
- Derive app cards from catalog records in [app-card.model.ts](../../apps/showcase/src/app/features/apps/models/app-card.model.ts), showing `Built-in app` for seeded apps and `Managed app` for admin-created apps.
- Gate the Apps directory `New app`, app edit, and app delete controls with `AccessService.canManageApps`, and gate sidebar workspace add, edit, and delete controls with `AccessService.canManageWorkspaces`, without checking role or group names in components.
- Move the app editor into [app-editor-dialog.ts](../../apps/showcase/src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts) for create and edit modes, require confirmation through the Apps directory delete dialog, and add a workspace delete confirmation dialog in [workspace-page.html](../../apps/showcase/src/app/features/workbench/workspace-page.html).
- Make workspace metadata catalog data read from `CatalogWorkspace`, keep `WorkspaceConfig` carrying its stable `key`, and update workspace metadata through `AppCatalogStore` intent methods from `WorkspacePage` and `WorkspaceEditorDialog`.
- Reconcile the shell on catalog changes: `ShellNavigationStore.reconcileCatalog()` updates open app tab labels, icons, and workspaces and closes tabs for deleted apps, while the shell cleanup effect removes workspace widget layouts, persisted widget state for removed workspaces, and app channel selections for deleted apps.
- Keep `ShowcaseHostBridge.apps()` derived from `AppCatalogStore.cards()`, merging open tab workspaces into `HostAppTarget` entries and resolving `app.open` from the catalog.
- Wait for `AppCatalogStore.loaded` before applying routes and reconciling tabs, show `apps-load-error`, `apps-save-error`, and `workspace-catalog-error` banners for catalog failures, and disable workspace deletion while only one workspace remains.
- Standardize the catalog ownership, capability gating, and cleanup rules in [AGENTS.md](../../AGENTS.md), [angular-instructions.md](../../.github/instructions/angular-instructions.md), the `state-management` and `widget-manager` skills, and the showcase and local backend docs.
- Add Playwright coverage in [app-catalog.spec.ts](../../tests/catalog/app-catalog.spec.ts) for admin app and workspace CRUD, reload persistence, the last-workspace `409`, tab cleanup after app deletion, hidden admin controls, and `403` enforcement for non-admin writes.

## Alternatives considered

- **Keep static built-in app definitions in showcase and persist only admin-created apps** - rejected because built-in workspace metadata would remain uneditable and the app list would still merge static constants with backend data.
- **Store a separate catalog per user** - rejected because apps and workspaces are shared resources, and admin edits would not be visible to other users.
- **Store the catalog in user-scoped `localStorage`** - rejected by the backend persistence rules in [ADR 0010](./0010-state-management-persistence-and-debugging.md).
- **Replace the whole catalog with `PUT /api/apps`** - rejected because concurrent edits would overwrite unrelated apps and workspaces, and server-side ID, slug, and key generation would be harder to enforce.
- **Let app slugs or workspace keys change on rename** - rejected because routes, workspace IDs, widget state keys, access decisions, and host targets depend on stable identifiers.
- **Allow deleting the last workspace of an app** - rejected because every app tab and workspace page expects at least one workspace, so the backend returns `409` and the UI disables the delete action.
- **Keep per-user workspace metadata overrides layered over catalog workspaces** - rejected because admin edits would collide with personal overrides and produce different workspace metadata per user; legacy overrides are migrated into the catalog instead.
- **Gate catalog mutations only in the client UI** - rejected because the backend is the security and integrity boundary and must reject missing capabilities with `403`.
- **Check `workspace-admin` role or group names in components** - rejected by [ADR 0011](./0011-authentication-access-and-roles.md); components use `AccessService` capability signals.
- **Prune dependent user state only in the browser that performed the delete** - rejected because other users would keep favourites, channel selections, widget layouts, and widget state for deleted IDs; the backend prunes all users during deletion and the client reconciles its route-scoped state.
- **Soft-delete or archive apps** - deferred because no requirement asked for recovery; hard deletion with cascade cleanup keeps the catalog and per-user state consistent.

## Consequences

### Positive

- Admins can create, edit, and delete apps and workspaces in the shared catalog, and every signed-in user sees the same app and workspace metadata after reload.
- App routes, workspace IDs `app:<appId>:<workspaceKey>`, access decisions, and host targets all derive from one backend-owned source with stable slugs and keys.
- The capability model is explicit: `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel` are backend-computed, exposed through `AccessService`, and enforced by HTTP `403` responses.
- Shared catalog state is separated from per-user state, so favourites, widget layouts, channel selections, and widget state snapshots stay user-scoped and survive catalog edits.
- Existing favourites, channel selections, widget instances, widget state, and legacy created apps migrate automatically when the backend loads an older state file.
- Deleting an app or workspace cleans up dependent user state in the backend and in the shell, and open tabs reconcile to removed catalog records without leaving stale routes.

### Negative

- The local backend now owns shared records in addition to per-user mock state, and its normalization and migration code must handle both shapes.
- App and workspace deletion requires cascade rewrites across every user record and matching client-side cleanup effects.
- Catalog mutations are serialized and applied from server responses rather than optimistically, so a failed request shows a save error instead of partially updating the local catalog.
- Existing local state files are rewritten on first load to seed the catalog and migrate legacy created apps and workspace metadata, and catalog seed changes require a state reset or migration to appear for existing workspaces.
- The client now has two cooperating stores for apps, `AppCatalogStore` for shared catalog records and `UserAppsStore` for favourites, instead of one combined user app store.

### Neutral

- Workspace metadata is edited through the catalog workspace forms, not through `/api/me/workspace-metadata`, and the workspace editor supports add and edit modes with a separate delete confirmation dialog.
- The Apps directory shows admin controls for the `workspace-admin` role, and the workspace sidebar shows add, edit, and delete workspace actions for that role.
- The seeded app IDs and workspace keys preserve existing routes and workspace IDs such as `app:builtin:interopability-test:workspace`, and migrated `created:` app IDs remain visible through `AccessService.appDecision()`.

## References

- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [host-commands.md](../../apps/showcase/docs/host-commands.md)
- [app-channels.md](../../apps/showcase/docs/app-channels.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [app-catalog.seed.mjs](../../tools/local-backend/app-catalog.seed.mjs)
- [catalog.mjs](../../tools/local-backend/catalog.mjs)
- [catalog-routes.mjs](../../tools/local-backend/catalog-routes.mjs)
- [state-store.mjs](../../tools/local-backend/state-store.mjs)
- [app-catalog.store.ts](../../apps/showcase/src/app/features/apps/state/app-catalog/app-catalog.store.ts)
- [app-catalog.persistence.ts](../../apps/showcase/src/app/features/apps/state/app-catalog/app-catalog.persistence.ts)
- [catalog-app.model.ts](../../apps/showcase/src/app/features/apps/models/catalog-app.model.ts)
- [app-catalog.spec.ts](../../tests/catalog/app-catalog.spec.ts)
- [ADR 0009: Showcase Shell and Workbench](./0009-showcase-shell-and-workbench.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
- [ADR 0011: Authentication, Access, and Roles](./0011-authentication-access-and-roles.md)
