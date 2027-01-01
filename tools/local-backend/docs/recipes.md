# Local Backend Recipes

Use these recipes when adding fixtures, access rules or authenticated writes to the local mock backend.
For endpoint and state behavior, see [local-backend.md](./local-backend.md).

## Reviewed app seeds

All seeded apps live under `configuration/apps/<slug>/app.json` and are loaded by [catalog/seed.mjs](../catalog/seed.mjs).
Each seed declares a stable `slug` that also serves as the app ID, plus `ownerProjectId`, `name`, `description`, `category`, `tags`, `icon`, `iconTone` and one or more `workspaces`.
Keep seed names within 40 characters and descriptions within 80 characters so they fit the app cards.
The `category` must be a canonical label from [app-categories.json](../../../configuration/app-categories.json); seeds are matched after trimming and case normalization, and unknown categories fail validation. See [app-categories.md](../../../configuration/docs/app-categories.md) for the registry schema and accent mapping.

1. Choose a folder name that matches the app slug.
2. Set `category` to a canonical label from `configuration/app-categories.json`.
3. Set `ownerProjectId` to a registered project in `configuration/projects`.
4. Give every workspace a stable `key` and list the widget types it may place.
5. Run `npx nx run projects:check` to validate app seeds, categories and ownership.
6. Call `POST /api/dev/reset` or delete `tmp/local-backend/state.json` and restart the backend to reseed.

## Release descriptors and pointers

Release fixtures live under `configuration/releases/<project-id>/<release-id>.json`, environment pointers under `configuration/environments/<environment>/pointers.json`, and the host compatibility profile at `configuration/host/runtime-profile.json`.

1. Build the widget projects and publish immutable assets with `node tools/releases/publish-release.mjs --project <project-id> --version <semver> --evidence "<suite>|<command>" --write-descriptor` for a new release, or `--descriptor <path>` to publish an existing fixture.
2. Keep `testEvidence` entries passed and include every suite marked `integration: true` in the project record's `e2eSuites`.
3. Keep `remoteEntry` on an approved origin under `/releases/widgets/<project-id>/<widget-type>/<version>/remoteEntry.js` and keep its digest in sync with the published asset directory.
4. Keep pointer `revision` values positive and unique per project, and set `previousReleaseId` only to an existing release for the same project.
5. Run `npx nx run releases:check` and call `POST /api/dev/reset` after editing fixtures.
6. Add negative tests for stale pointer revisions (`409`), non-approver writes (`403`), incompatible descriptors (`400`) and disabled widget placeholder behavior.

## Access policies

Mock personas, groups and roles live in [auth/oauth/mock-identity.mjs](../auth/oauth/mock-identity.mjs), and the persisted policy model and seed live in [auth/access-policy/model.mjs](../auth/access-policy/model.mjs) and [auth/access-policy/state.mjs](../auth/access-policy/state.mjs).
Access decisions use `visible`, `readOnly`, `locked`, and `hidden` levels with optional role and group selectors.

- Apps target `{ kind: "app", appId }`.
- Workspaces target `{ kind: "workspace", appId, workspaceKey }`.
- Widgets target `{ kind: "widget", widgetType, appId?, workspaceKey? }`; omit app scope for global widget rules.
- Widget policies may include `features` keyed by feature key with `enabled` and optional `create`, `read`, `update`, and `delete` role and group allowlists; omitted entries default to enabled with all actions allowed.
- `visibleTo` is an optional allowlist; unmatched sessions resolve hidden.
- `rules` apply `readOnly`, `locked`, or `hidden` to selected roles and groups; hidden wins over locked, which wins over read-only.
- Admin writes use `GET/PUT/DELETE /api/access-policies` with `manageAccess` and `expectedRevision`; the app and workspace access dialogs use the same policy store and include widget scope and feature permission controls.
- The seeded policy state starts empty, so the admin and tester personas receive default access and default feature permissions until policies are added through the admin surfaces.
- Reset backend state after changing seeded policies so sessions receive fresh access decisions.

## Capabilities and revision checks

- Only `workspace-admin` grants `manageApps`, `manageWorkspaces`, `manageWidgets`, `manageAccess` and `switchAppChannel`; the `tester` role grants none.
- App catalog writes require `manageApps`.
- Workspace catalog writes require `manageWorkspaces`.
- Workspace widget writes at `/api/me/workspace-widgets` require an authenticated session only so per-user layouts persist for every role.
- App channel writes require `switchAppChannel`.
- Widget state writes at `/api/me/widget-state` require an authenticated session and feature permissions for registered gated slices such as `core-filter` `snapshots`.
- Missing capabilities or feature permissions return `403`, stale release or pointer revisions return `409`, and invalid payloads return `400` without partial changes.

Add negative tests for `403`, `409` and `400` cases beside the happy path.
The mock backend exposes `admin` and `tester` personas; add personas alongside the roles and restrictions they exercise.

## Resetting local state

Use either reset path after changing seeds, release fixtures or access rules:

```sh
curl -X POST http://localhost:4400/api/dev/reset
```

or delete `tmp/local-backend/state.json` and restart the backend.
Run `npm run stop:local` before Playwright when fixture changes require fresh local servers.
