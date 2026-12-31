# Shared Catalog, Compositions, and Releases

This document covers the backend semantics for the shared app catalog, shared compositions and publications, catalogue search, and shared widget releases.
Backend behavior, endpoints, roles, commands, and options live in [local-backend.md](./local-backend.md) and [local-backend-endpoints.md](./local-backend-endpoints.md), and fixture recipes live in [recipes.md](./recipes.md).

## Shared app catalog

- Backend state stores the catalog at `catalog` as `{ seeded, apps }`, with each app owning its nested `workspaces`, `widgetTypes`, and timestamps.
- Every seeded built-in app comes from reviewed `configuration/apps/<slug>/app.json` definitions, including `builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, and `builtin:ai-chat`; [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs) loads them through `loadConfiguredAppSeeds()` and adds timestamps and `origin: "builtin"`.
- Each app seed declares an `ownerProjectId`; `composition.json` remains optional for app-only fixtures and must match the app workspace keys and `widgetTypes` when present. See [launch-gates.md](../../../configuration/docs/launch-gates.md) and [recipes.md](./recipes.md).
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

## Shared compositions

- Shared composition definitions live in the top-level `compositions` state record as `{ seeded, definitions }`, separate from `catalog`, `users` and `sessions`; each definition stores `schemaVersion`, `workflowId`, `appId`, `ownerProjectId`, workspaces with stable placement IDs and layout, required message links, a monotonic `revision`, and `updatedAt`.
- Fixtures are read from `configuration/apps/<workflow-id>/composition.json`, validated as versioned export documents and seeded with revision `1`; `POST /api/dev/reset` and state normalization re-read fixtures deterministically.
- `GET /api/compositions` and `GET /api/compositions/:workflowId` omit definitions for hidden apps and hidden workspaces, and return `404` for hidden or unknown workflows; `GET /api/compositions/:workflowId/export` returns a `{ kind: "composition-export", exportVersion: 1, workflowId, revision?, exportedAt, definition }` document with the same visibility filtering.
- `PUT /api/compositions/:workflowId` requires `expectedRevision`, a valid definition and a workflow maintainer team for the owner project (and both projects on an owner transfer), rejects stale writes with `409`, unauthorized writers with `403`, and invalid payloads or references with `400` without partial changes.
- `POST /api/compositions/import` requires a versioned export document and `expectedRevision`; it validates the definition, imports changed content with the next revision, and returns `imported: false` with the existing revision when content is unchanged.
- Validation checks app and workspace references, widget types, owning projects, placement IDs, 12-column layout bounds and required message links.
  See [recipes.md](./recipes.md) for fixture authoring rules.

## Composition publications and catalogue search

- Environment publication records live in the top-level `compositionPublications` record as `{ seeded, environments }`; each environment stores publications with `workflowId`, `appId`, `ownerProjectId`, `definitionRevision`, monotonic `publicationRevision`, validated `catalogueRevision`, publisher, approved teams, timestamp and optional reason.
- Fixtures seed preview and development publications for composition definitions in the owner project's supported environments, and `POST /api/dev/reset` and state normalization restore them deterministically.
- `PUT /api/environments/:environment/compositions/:workflowId` requires the owner project to support the environment, a workflow maintainer team, matching `expectedRevision` and `expectedPublicationRevision`, and validates the complete definition against the environment catalogue snapshot and session access.
- Missing or disabled widgets are rejected as unavailable, hidden or locked app, workspace and widget references as restricted, and unknown widgets, invalid placements or unsupported required message links as invalid; failures return `400` with `error` and `details` without recording partial publications or changing revisions.
- `GET /api/environments/:environment/compositions` returns access-filtered published definitions with their publication records; publication revisions, definition revisions and catalogue revisions stay separate from per-user state and widget releases.
- `GET /api/catalogues/:environment/search` filters the access-filtered catalogue snapshot by `q`, `domainId`, `projectId`, `publishes`, `subscribes` and `available`, adds `domainId` from the project registry, and returns `available` and disabled reasons for authors.

## Shared widget releases

- Release descriptors live in the `releases` state record as `{ seeded, descriptors }`, environment pointers in `releasePointers` as `{ seeded, environments }`, catalogue snapshots in `catalogues` as `{ seeded, snapshots }`, disabled widgets in `disabledWidgets` as `{ seeded, entries }`, and audit history in `releaseAudit` as `{ seeded, entries }`; none of them are stored in per-user preferences or widget state.
- Fixtures are read from `configuration/releases/<project-id>/<release-id>.json` and `configuration/environments/<environment>/pointers.json`, validated against `configuration/projects`, the widget inventory and `configuration/host/runtime-profile.json`; `POST /api/dev/reset` and state normalization reseed deterministically.
- `POST /api/releases` requires a project maintainer or reviewer team and rejects existing release IDs with `409` to keep descriptors immutable.
- `PUT /api/environments/:environment/pointers/:projectId` requires a team listed in `releaseApprovers[environment]`, a matching `expectedRevision`, a compatible descriptor and passed registered integration-suite evidence; it advances only that project's pointer and increments that environment's `catalogueRevision`.
- `POST /api/environments/:environment/pointers/:projectId/rollback` restores `previousReleaseId` only when `expectedRevision` matches and the optional `failedReleaseId` is still current; stale rollbacks and concurrent promotions return `409` without changing another project.
- `GET /api/catalogues/:environment` validates global widget type and container uniqueness and filters entries against session effective access decisions; hidden widgets are omitted while disabled widgets remain with `disabled: true` and their reason.
- `PUT /api/environments/:environment/disabled-widgets/:widgetType` requires a core maintainer team, a non-empty reason, an active widget entry and the current `expectedCatalogueRevision`; it records `disable` and `restore` audit entries.
- Mock personas carry fixture team IDs for release and workflow authorization: `admin` has every widget and workflow project fixture team, `analyst` has `team-investment-research`, `team-workflow-automation`, `team-client-reporting`, `team-risk-management` and `team-analytics-reporting`, and `viewer` has none.
- Workflow maintainer authority derives from the owner project's `maintainers` and `reviewers` teams; the session response exposes `teams` and `workflowMaintainerProjects`, and `GET /api/projects` returns per-session `workflowMaintainer` flags.
