# Local Backend

`local-backend` is a local HTTP mock backend for showcase OAuth sessions, the shared app and workspace catalog, and persisted per-user state.
It runs on port `4400` and stores state in `tmp/local-backend/state.json`.
It is the replacement for browser `localStorage` persistence.

## Behavior

1. [server.mjs](../server.mjs) boots the server and listens on the configured port.
2. [http/request-handler.mjs](../http/request-handler.mjs) resolves CORS preflight, matches static and `:param` routes, validates sessions with [auth/mock-oauth.mjs](../auth/mock-oauth.mjs), and converts errors into JSON responses.
3. [auth/oauth-routes.mjs](../auth/oauth-routes.mjs) owns `/api/health` and the `/api/oauth/*` routes, including session cookies.
4. [catalog/catalog-routes.mjs](../catalog/catalog-routes.mjs), [catalog/app-category-routes.mjs](../catalog/app-category-routes.mjs), [catalog/catalog-app-routes.mjs](../catalog/catalog-app-routes.mjs), [catalog/catalog-workspace-routes.mjs](../catalog/catalog-workspace-routes.mjs) and [catalog/catalog-route-helpers.mjs](../catalog/catalog-route-helpers.mjs) own the `/api/apps`, `/api/app-categories` and workspace catalog routes, capability checks, visibility filtering and cascade cleanup.
5. [composition/composition-routes.mjs](../composition/composition-routes.mjs) is the declarative route table for access-filtered `/api/compositions` reads and exports, revision-checked writes and imports, environment publication routes and access-filtered `/api/catalogues/:environment/search`; [composition/composition-authoring-handlers.mjs](../composition/composition-authoring-handlers.mjs) and [composition/composition-publication-handlers.mjs](../composition/composition-publication-handlers.mjs) own the named handlers, [composition/composition-visibility.mjs](../composition/composition-visibility.mjs) filters definitions by session access, [composition/composition-route-helpers.mjs](../composition/composition-route-helpers.mjs) owns route context, payload, result and catalogue snapshot helpers, [composition-state.mjs](../composition-state.mjs) is the facade over [composition/composition-records.mjs](../composition/composition-records.mjs), [composition/composition-authorization.mjs](../composition/composition-authorization.mjs), [composition/composition-write-pipeline.mjs](../composition/composition-write-pipeline.mjs), [composition/composition-import.mjs](../composition/composition-import.mjs), [composition/composition-publish.mjs](../composition/composition-publish.mjs) and [composition/composition-publish-rules.mjs](../composition/composition-publish-rules.mjs) for workflow maintainer checks, record access, shared write and import updates, publish validation and publication records, [composition/composition-search.mjs](../composition/composition-search.mjs) owns catalogue search filtering, and [compositions.mjs](../compositions.mjs) seeds and normalizes shared composition fixtures and publications from `configuration/apps/<workflow-id>/composition.json`.
6. [catalog/project-routes.mjs](../catalog/project-routes.mjs) exposes authenticated project summaries with per-session workflow maintainer flags from `configuration/projects`.
7. [release/release-routes.mjs](../release/release-routes.mjs) is the declarative route table for release descriptor reads and registration, environment pointer reads, promotion, rollback and availability routes, and access-filtered `/api/catalogues/:environment` snapshots; [release/release-query-handlers.mjs](../release/release-query-handlers.mjs) and [release/release-authoring-handlers.mjs](../release/release-authoring-handlers.mjs) own the named route handlers, and [release/release-route-helpers.mjs](../release/release-route-helpers.mjs) owns route context, payload, result and disabled-widget helpers, while [releases.mjs](../releases.mjs) is the facade over [release/release-seed-state.mjs](../release/release-seed-state.mjs), [release/release-record-normalizers.mjs](../release/release-record-normalizers.mjs), [release/release-catalogue-normalizer.mjs](../release/release-catalogue-normalizer.mjs) and [release/release-state-normalization.mjs](../release/release-state-normalization.mjs) for seeding and resetting release descriptors, pointers, catalogue snapshots, disabled widgets and release audit records from `configuration/releases`, `configuration/environments` and `configuration/host`, normalizing stored release records and snapshots, and orchestrating release-state normalization.
8. [auth/user-routes.mjs](../auth/user-routes.mjs) owns the `/api/me/*` routes, capability checks, and user-state persistence.
9. [catalog.mjs](../catalog.mjs) is the facade over [catalog/catalog-category-registry.mjs](../catalog/catalog-category-registry.mjs), [catalog/catalog-values.mjs](../catalog/catalog-values.mjs), [catalog/catalog-input-normalizers.mjs](../catalog/catalog-input-normalizers.mjs) and [catalog/catalog-stored-normalizers.mjs](../catalog/catalog-stored-normalizers.mjs) for loading the canonical app category registry from `configuration/app-categories.json`, generating unique immutable slugs and workspace keys, creating default workspaces for new apps, validating and normalizing app and workspace payloads, and normalizing stored apps and workspaces while canonicalizing legacy stored categories to canonical labels or the default category without dropping apps.
10. [normalizers.mjs](../normalizers.mjs) is the facade over [normalizers/normalizers-preferences.mjs](../normalizers/normalizers-preferences.mjs), [normalizers/normalizers-workspace.mjs](../normalizers/normalizers-workspace.mjs), [normalizers/normalizers-widget-state.mjs](../normalizers/normalizers-widget-state.mjs), [normalizers/normalizers-widget-collapse.mjs](../normalizers/normalizers-widget-collapse.mjs) and [normalizers/normalizers-user.mjs](../normalizers/normalizers-user.mjs), with shared guards in [normalizers/normalizer-primitives.mjs](../normalizers/normalizer-primitives.mjs), for validating and normalizing preference, workspace widget, widget state, collapsed widget, app channel and user app favourite payloads.
11. [http/http.mjs](../http/http.mjs) provides JSON responses, CORS headers, cookie parsing, session cookies, and bounded JSON body reading.
12. [auth/mock-oauth.mjs](../auth/mock-oauth.mjs), [auth/mock-identity.mjs](../auth/mock-identity.mjs) and [auth/access-rules.mjs](../auth/access-rules.mjs) own OAuth codes, session validation, personas, fixture teams, role capabilities, and effective access computation.
13. Authorization and token exchange create an opaque session reference in an HttpOnly `showcase_mock_session` cookie, and the token response also returns the opaque session reference when the client requests the cross-origin bearer fallback with `X-Showcase-Session-Mode: bearer`.
14. [state/state-store.mjs](../state/state-store.mjs), [state/state-normalization.mjs](../state/state-normalization.mjs) and [state/legacy-state-migration.mjs](../state/legacy-state-migration.mjs) load and save sessions, the shared catalog, shared compositions and publications, release records and per-user state with atomic serialized JSON writes, seed catalog, compositions, publications and release fixtures, and migrate saved grid state, created apps and workspace metadata.
15. Composition writes, imports and publications validate against the current app catalog, the project registry and a data-only widget metadata catalogue read from widget metadata files without executing remote code; publications validate against the candidate environment catalogue snapshot and session access.
16. Release descriptor validation checks project ownership, widget metadata, immutable remote-entry paths, approved origins, host-contract ranges, required singleton versions, message catalogs and registered integration-suite evidence without executing remotes.
17. User state endpoints require a valid session cookie or `Authorization: Bearer <session>` header and scope data to the authenticated user ID.
18. Catalog endpoints require an authenticated session and filter hidden apps and workspaces from `GET /api/apps`; mutation endpoints require the matching capability and return HTTP `403` otherwise.
19. Request errors return JSON `{ "error": "..." }` with 400, 401, 403, 404, 409, 413, or 500 status codes, plus a `details` array when a validation or publication step records multiple errors.
20. [widget-lifecycle/widget-lifecycle-routes.mjs](../widget-lifecycle/widget-lifecycle-routes.mjs) exposes the authenticated widget lifecycle report joined from inventory, domain groups, project ownership, lifecycle records, releases, compositions, saved placements and aggregate usage, and accepts host-side widget usage events through the [widget-lifecycle.mjs](../widget-lifecycle.mjs) facade over [widget-lifecycle/widget-usage-state.mjs](../widget-lifecycle/widget-usage-state.mjs), [widget-lifecycle/widget-references.mjs](../widget-lifecycle/widget-references.mjs) and [widget-lifecycle/widget-lifecycle-report.mjs](../widget-lifecycle/widget-lifecycle-report.mjs); lifecycle records live in `configuration/widgets/<widget-type>.json`, not in backend state.

Internal modules are grouped by concern into `auth/`, `catalog/`, `composition/`, `http/`, `normalizers/`, `release/`, `state/` and `widget-lifecycle/`, while `server.mjs` is the entrypoint and `catalog.mjs`, `compositions.mjs`, `composition-state.mjs`, `normalizers.mjs`, `releases.mjs` and `widget-lifecycle.mjs` remain package-root facades.

## Endpoints

| Method | Path                                                          | Purpose                                                                                                                                |
| ------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                                                 | Health check                                                                                                                           |
| GET    | `/api/oauth/personas`                                         | Mock personas for the authorize screen                                                                                                 |
| POST   | `/api/oauth/authorize`                                        | Validate an authorization request and return a code                                                                                    |
| POST   | `/api/oauth/token`                                            | Verify PKCE, create a session, and set the session cookie                                                                              |
| GET    | `/api/oauth/session`                                          | Validate the session cookie and return user, role, capabilities, groups, and access                                                    |
| POST   | `/api/oauth/revoke`                                           | Revoke the session and clear the cookie                                                                                                |
| GET    | `/api/app-categories`                                         | Read the canonical app category registry with default category and accent palette keys; requires an authenticated session              |
| GET    | `/api/apps`                                                   | Read visible catalog apps with their nested workspaces for the signed-in session                                                       |
| POST   | `/api/apps`                                                   | Create a managed app with a default workspace; requires `manageApps`; returns `201`                                                    |
| PUT    | `/api/apps/:appId`                                            | Update app metadata without changing its slug; requires `manageApps`                                                                   |
| DELETE | `/api/apps/:appId`                                            | Delete an app and its workspaces and prune dependent user state; requires `manageApps`                                                 |
| POST   | `/api/apps/:appId/workspaces`                                 | Add a catalog workspace keyed from its label; requires `manageWorkspaces`; returns `201`                                               |
| PUT    | `/api/apps/:appId/workspaces/:workspaceKey`                   | Update workspace metadata without changing its key; requires `manageWorkspaces`                                                        |
| DELETE | `/api/apps/:appId/workspaces/:workspaceKey`                   | Delete a workspace and prune dependent user state; requires `manageWorkspaces`; returns `409` for the last workspace                   |
| GET    | `/api/projects`                                               | Read project summaries with per-session workflow maintainer flags                                                                      |
| GET    | `/api/compositions`                                           | Read access-filtered shared composition definitions for the signed-in session                                                          |
| GET    | `/api/compositions/:workflowId`                               | Read one access-filtered shared composition definition or return `404`                                                                 |
| GET    | `/api/compositions/:workflowId/export`                        | Read a versioned `composition-export` document or return `404` for missing or hidden definitions                                       |
| PUT    | `/api/compositions/:workflowId`                               | Validate and save a composition with `expectedRevision`; requires an owner workflow maintainer team; returns `409` for stale revisions |
| POST   | `/api/compositions/import`                                    | Validate and import a versioned export document with `expectedRevision`; unchanged imports are idempotent                              |
| GET    | `/api/environments/:environment/compositions`                 | Read access-filtered published compositions with their publication records                                                             |
| PUT    | `/api/environments/:environment/compositions/:workflowId`     | Validate and publish a composition with expected definition and publication revisions; requires a workflow maintainer team             |
| GET    | `/api/catalogues/:environment/search`                         | Search the access-filtered deployed catalogue snapshot by text, domain, project, capability and availability                           |
| GET    | `/api/widget-lifecycle`                                       | Read the widget lifecycle report for an environment; requires an authenticated session                                                 |
| POST   | `/api/widget-usage`                                           | Record a host-side `render` or `load-failure` event for a known widget type and authenticated user; returns `202`                      |
| GET    | `/api/releases`                                               | Read registered immutable release descriptors                                                                                          |
| POST   | `/api/releases`                                               | Validate and register an immutable release descriptor; requires a project maintainer or reviewer; returns `201`                        |
| GET    | `/api/releases/audit`                                         | Read the release audit trail for registrations, promotions, rollbacks, disable and restore actions                                     |
| GET    | `/api/releases/:projectId/:releaseId`                         | Read one immutable release descriptor or return `404`                                                                                  |
| GET    | `/api/environments/:environment/pointers`                     | Read active per-project release pointers for an environment                                                                            |
| GET    | `/api/environments/:environment/pointers/:projectId`          | Read one project release pointer or return `404`                                                                                       |
| PUT    | `/api/environments/:environment/pointers/:projectId`          | Promote a release with `expectedRevision` and release approver teams; returns `409` for stale revisions                                |
| POST   | `/api/environments/:environment/pointers/:projectId/rollback` | Restore the previous release when the expected revision and failed release still match                                                 |
| GET    | `/api/environments/:environment/disabled-widgets`             | Read disabled widgets and their recorded reasons for an environment                                                                    |
| PUT    | `/api/environments/:environment/disabled-widgets/:widgetType` | Disable or restore an active widget with a reason and expected catalogue revision; requires a core team                                |
| GET    | `/api/catalogues/:environment`                                | Read one revisioned, access-filtered deployed catalogue snapshot                                                                       |
| GET    | `/api/me/preferences`                                         | Read the signed-in user's design system preferences                                                                                    |
| PUT    | `/api/me/preferences`                                         | Save design system preferences                                                                                                         |
| GET    | `/api/me/workspace-widgets`                                   | Read the signed-in user's workspace widget map                                                                                         |
| PUT    | `/api/me/workspace-widgets`                                   | Save the workspace widget map; requires `manageWidgets`                                                                                |
| GET    | `/api/me/app-channels`                                        | Read the signed-in user's per-app channel selections                                                                                   |
| PUT    | `/api/me/app-channels`                                        | Save per-app channel selections; requires `switchAppChannel`                                                                           |
| GET    | `/api/me/widget-state`                                        | Read the signed-in user's persisted widget state snapshot map                                                                          |
| PUT    | `/api/me/widget-state`                                        | Save the widget state snapshot map                                                                                                     |
| GET    | `/api/me/apps`                                                | Read the signed-in user's favourite app IDs                                                                                            |
| PUT    | `/api/me/apps`                                                | Save the signed-in user's favourite app IDs                                                                                            |
| POST   | `/api/dev/reset`                                              | Clear sessions and user state, reseed the shared catalog, compositions and release fixtures, and save the state file                   |

## Commands

Start the backend on port `4400`:

```sh
npx nx run local-backend:serve
npx nx run local-backend:test
```

Showcase local development proxies `/api` to this server through [proxy.local.config.cjs](../../../apps/showcase/proxy.local.config.cjs).
Playwright reuses running local servers when `CI` is not set; run `npm run stop:local` after changing backend code, seeds, compositions or release fixtures before running `npm run test:visual` or `npm run test:release`.
The release smoke suite `tests/release/release-catalogue.spec.ts` runs through `npm run test:release` against a dedicated `tmp/playwright-release/state.json` state file and resets the seeded release records with `POST /api/dev/reset`.

## Shared app catalog

- Backend state stores the catalog at `catalog` as `{ seeded, apps }`, with each app owning its nested `workspaces`, `widgetTypes`, and timestamps.
- Seeded built-in apps have IDs `builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, and `builtin:ai-chat`, `origin: "builtin"`, and the workspace keys and initial widget placements defined in [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs).
- Reviewed app seeds under `configuration/apps/<workflow-id>/app.json`, including the pilot apps and workflow apps, are loaded into the same seeded catalog with timestamps and `origin: "builtin"`; workspace seeds may set `layoutMode` and default to `fit`. See [launch-gates.md](../../../configuration/docs/launch-gates.md) for the workflow onboarding table.
  See [recipes.md](./recipes.md) for the seed format and reset workflow.
- Admin-created apps have IDs `managed:<uuid>` and `origin: "managed"`, and `POST /api/apps` automatically creates a default workspace with key `workspace` copied from the app name, icon, and description.
- App slugs are generated once from the app name with `uniqueSlug()` and stay immutable; workspace keys are generated once from the workspace label with `uniqueWorkspaceKey()` and stay immutable.
- App slugs and workspace keys are unique in their scope with numeric suffixes such as `-2` on collisions, and existing workspace keys and widget placements are preserved across metadata edits.
- App payloads require a non-empty name, category, and icon, a string description, an array of non-empty tags, and a valid icon tone; duplicate tags are removed case-insensitively.
- App categories are validated against `configuration/app-categories.json`; matching trims whitespace and compares labels case-insensitively, stored values use the canonical label, missing categories fail with `400` (`App category is required.`) and unknown categories fail with `400` (`App category is invalid.`).
- Legacy stored apps with non-canonical or missing categories are normalized during state normalization to the matching canonical label or the default `General` category instead of being dropped, and normalized legacy creations use the same rules.
- `GET /api/app-categories` returns `{ schemaVersion, defaultCategory, categories }` from the shared registry loader in [app-categories.mjs](../../projects/records/app-categories.mjs) for the signed-in session, and the registry schema and change procedure live in [app-categories.md](../../../configuration/docs/app-categories.md).
- Workspace payloads require a non-empty label and icon, a string description, an optional `layoutMode` of `fit` or `scroll` defaulting to `fit`, and optional badge text with a valid badge variant; clearing the badge removes both badge and badge variant.
- Per-user workspace widget payloads accept an optional placement `frame` object with boolean `hideHeader` and `transparentBackground` keys, preserve it on `PUT /api/me/workspace-widgets`, and reject unknown keys or non-boolean values with `400`.
- `GET /api/apps` omits apps and workspaces that resolve to `hidden` for the session and keeps locked items for client decoration.
- Deleting an app removes the app and its workspaces and prunes every user's matching favourite app ID, app channel selection, workspace widget map entry, migrated workspace metadata entry, and widget state snapshot entries whose encoded app ID or workspace ID segments match.
- Deleting a workspace keeps at least one workspace per app, returns `409` for the last workspace, and prunes every user's matching workspace widget map entry, migrated workspace metadata entry, and widget state snapshot entries for that workspace.
- Per-user `userApps.createdApps` become managed catalog apps with their existing IDs preserved, and per-user `workspaceMetadata` overrides update the matching catalog workspace during state normalization; the old fields are removed from user state.
- Catalog changes require `manageApps` or `manageWorkspaces`; missing capabilities return `403`, unknown apps or workspaces return `404`, and invalid payloads or IDs return `400`.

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

## Roles and capabilities

Each mock persona has a workspace role.
The session response includes the role and computed capabilities so the client does not check group or role names in components.
Only the `workspace-admin` role grants `manageWidgets`, `manageWorkspaces`, `manageApps`, and `switchAppChannel`; `workspace-member` and `workspace-viewer` receive all four capabilities as `false`.
The backend rejects workspace widget writes without `manageWidgets`, app catalog writes without `manageApps`, workspace catalog writes without `manageWorkspaces`, and app channel writes without `switchAppChannel` with HTTP `403`.
Favourite app writes at `/api/me/apps` require an authenticated session but no workspace capability.
App channel payloads map each app ID to `{ "kind": "private" }` or `{ "kind": "shared", "color": "red" | "amber" | "green" | "blue" | "violet" }`; the runtime channel key resolves private selections to `private:<appId>:<workspaceId>` per workspace and keeps shared colour channels app-wide.
Access rules use app IDs, full workspace IDs and nested widget type keys; see [recipes.md](./recipes.md) for the key formats and the pilot rules.
Widget state payloads map encoded widget state keys to `{ "schemaVersion": number, "state": object }` snapshots; each user's state includes a `widgetState` object.
`normalizeWidgetState` rejects keys longer than 512 characters, snapshots whose `schemaVersion` is not a finite number or whose `state` is not an object, snapshot entries over 200,000 UTF-8 bytes, and payloads over 2,000,000 UTF-8 bytes with `400` or `413` responses.
Widget state writes require an authenticated session but no workspace capability; each widget owns and validates its state schema, and the backend stores opaque snapshots.
Legacy `gridState` entries are copied into `widgetState` during user-state normalization; existing grid keys keep the same encoded four-segment shape.
Removing a widget prunes all of its widget state keys on the client before the full map is saved; the backend stores the map as sent.

## Options

- `--port=<port>` or `LOCAL_BACKEND_PORT` changes the port from the `localBackend` value in `tools/ports/ports.json`.
- `LOCAL_BACKEND_ALLOWED_ORIGINS` adds comma-separated origins to the localhost CORS allowlist, for example the GitHub Pages origin used by a deployed Showcase; localhost origins are always allowed.
- CORS responses include private-network preflight permission so an HTTPS GitHub Pages Showcase can call the local backend.
- `LOCAL_BACKEND_STATE_FILE` changes the state file path; relative paths resolve from the workspace root.
- Delete the state file and restart the backend, or send `POST /api/dev/reset`, to reset stored sessions and user state and reseed the shared catalog from [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs), shared compositions and publications from [compositions.mjs](../compositions.mjs), and release state from [releases.mjs](../releases.mjs).

## Devcontainer

`.devcontainer/devcontainer.json` forwards port `4400` with the other workspace ports from `tools/ports/ports.json`.
`npx nx run ports:sync-devcontainer` adds missing forwarded ports and `npx nx run ports:check` verifies the port assignments.
Rebuild or reopen the devcontainer after changing `forwardPorts`, or add the port in the editor Ports view.
