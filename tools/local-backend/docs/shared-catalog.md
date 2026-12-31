# Shared Catalog and Releases

This document covers the backend semantics for the shared app catalog, catalogue snapshots, and shared widget releases.
Backend behavior, endpoints, roles, commands, and options live in [local-backend.md](./local-backend.md) and [local-backend-endpoints.md](./local-backend-endpoints.md), and fixture recipes live in [recipes.md](./recipes.md).

## Shared app catalog

- Backend state stores the catalog at `catalog` as `{ seeded, apps }`, with each app owning its nested `workspaces`, `widgetTypes`, and timestamps.
- Every seeded built-in app comes from reviewed `configuration/apps/<slug>/app.json` definitions, including `builtin:core-dashboard`; [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs) loads them through `loadConfiguredAppSeeds()` and adds timestamps and `origin: "builtin"`.
- Each app seed declares an `ownerProjectId` and its workspaces; see [launch-gates.md](../../../configuration/docs/launch-gates.md) and [recipes.md](./recipes.md).
- Admin-created apps have IDs `managed:<uuid>` and `origin: "managed"`, and `POST /api/apps` automatically creates a default workspace with key `workspace` copied from the app name, icon, and description.
- App slugs are generated once from the app name with `uniqueSlug()` and stay immutable; workspace keys are generated once from the workspace label with `uniqueWorkspaceKey()` and stay immutable.
- App slugs and workspace keys are unique in their scope with numeric suffixes such as `-2` on collisions, and existing workspace keys and widget placements are preserved across metadata edits.
- App payloads require a non-empty name, category, and icon, a string description, an array of non-empty tags, and a valid icon tone; duplicate tags are removed case-insensitively.
- App categories are validated against `configuration/app-categories.json`; matching trims whitespace and compares labels case-insensitively, stored values use the canonical label, missing categories fail with `400` (`App category is required.`) and unknown categories fail with `400` (`App category is invalid.`).
- Legacy stored apps with non-canonical or missing categories are normalized during state normalization to the matching canonical label or the default `General` category instead of being dropped, and normalized legacy creations use the same rules.
- `GET /api/app-categories` returns `{ schemaVersion, defaultCategory, categories }` from the shared registry loader in [app-categories.mjs](../../projects/records/app-categories.mjs) for the signed-in session, and the registry schema and change procedure live in [app-categories.md](../../../configuration/docs/app-categories.md).
- Workspace payloads require a non-empty label and icon, a string description, an optional `layoutMode` of `fit` or `scroll` defaulting to `fit`, and optional badge text with a valid badge variant; clearing the badge removes both badge and badge variant.
- Per-user workspace widget payloads accept an optional placement `frame` object with boolean `hideHeader` and `transparentBackground` keys, preserve it on `PUT /api/me/workspace-widgets`, and reject unknown keys or non-boolean values with `400`.
- `GET /api/apps` omits apps and workspaces that resolve to `hidden` for the session, omits apps whose workspaces all resolve hidden, and keeps locked and read-only items for client decoration.
- Deleting an app removes the app and its workspaces and prunes every user's favourite app ID, app channel selection, workspace widget map entry, migrated workspace metadata entry, widget state snapshot entries whose encoded app ID or workspace ID segments match, and matching persisted access policies.
- Deleting a workspace keeps at least one workspace per app, returns `409` for the last workspace, and prunes every user's matching workspace widget map entry, migrated workspace metadata entry, and widget state snapshot entries for that workspace.
- Per-user `userApps.createdApps` become managed catalog apps with their existing IDs preserved, and per-user `workspaceMetadata` overrides update the matching catalog workspace during state normalization; the old fields are removed from user state.
- Catalog changes require `manageApps` or `manageWorkspaces`; missing capabilities return `403`, unknown apps or workspaces return `404`, and invalid payloads or IDs return `400`.

## Access policies

- Persisted policies live in `state.accessPolicies` as `{ schemaVersion, seeded, revision, policies }`; each policy targets an app, workspace, scoped widget, or global widget with role/group selectors and `visibleTo`, `readOnly`, `locked`, or `hidden` decisions.
- `GET /api/access-policies`, `PUT /api/access-policies`, and `DELETE /api/access-policies/:policyId` require `manageAccess`, return unfiltered targets for admin editing, validate payloads and resources, and enforce `expectedRevision` with `409`.
- Policies are normalized during state normalization, reseeded on `POST /api/dev/reset`, and pruned when apps or workspaces are deleted; session access is recomputed from current state on validation.

## Shared widget releases

- Release descriptors live in the `releases` state record as `{ seeded, descriptors }`, environment pointers in `releasePointers` as `{ seeded, environments }`, catalogue snapshots in `catalogues` as `{ seeded, snapshots }`, disabled widgets in `disabledWidgets` as `{ seeded, entries }`, and audit history in `releaseAudit` as `{ seeded, entries }`; none of them are stored in per-user preferences or widget state.
- Fixtures are read from `configuration/releases/<project-id>/<release-id>.json` and `configuration/environments/<environment>/pointers.json`, validated against `configuration/projects`, the widget inventory and `configuration/host/runtime-profile.json`; `POST /api/dev/reset` and state normalization reseed deterministically.
- `POST /api/releases` requires a project maintainer or reviewer team and rejects existing release IDs with `409` to keep descriptors immutable.
- `PUT /api/environments/:environment/pointers/:projectId` requires a team listed in `releaseApprovers[environment]`, a matching `expectedRevision`, a compatible descriptor and passed registered integration-suite evidence; it advances only that project's pointer and increments that environment's `catalogueRevision`.
- `POST /api/environments/:environment/pointers/:projectId/rollback` restores `previousReleaseId` only when `expectedRevision` matches and the optional `failedReleaseId` is still current; stale rollbacks and concurrent promotions return `409` without changing another project.
- `GET /api/catalogues/:environment` validates global widget type and container uniqueness and filters entries against session effective access decisions; hidden widgets are omitted while disabled widgets remain with `disabled: true` and their reason.
- `PUT /api/environments/:environment/disabled-widgets/:widgetType` requires a core maintainer team, a non-empty reason, an active widget entry and the current `expectedCatalogueRevision`; it records `disable` and `restore` audit entries.
- Mock personas carry fixture team IDs for release authorization: `admin` has every widget project fixture team, `analyst` has `team-investment-research`, and `viewer` has none.
