# Local Backend Recipes

Use these recipes when adding fixtures, access rules or authenticated writes to the local mock backend.
For endpoint and state behavior, see [local-backend.md](./local-backend.md).

## Reviewed app seeds

All seeded apps live under `configuration/apps/<slug>/app.json` and are loaded by [app-catalog.seed.mjs](../catalog/app-catalog.seed.mjs).
Each seed declares a stable `id`, `slug`, `ownerProjectId`, `name`, `description`, `category`, `tags`, `icon`, `iconTone` and one or more `workspaces`.
Keep seed names within 40 characters and descriptions within 80 characters so they fit the app cards.
The `category` must be a canonical label from [app-categories.json](../../../configuration/app-categories.json); seeds are matched after trimming and case normalization, and unknown categories fail validation. See [app-categories.md](../../../configuration/docs/app-categories.md) for the registry schema and accent mapping.

1. Choose a folder name that matches the app slug.
2. Set `category` to a canonical label from `configuration/app-categories.json`.
3. Set `ownerProjectId` to a registered project in `configuration/projects`.
4. Give every workspace a stable `key` and list the widget types it may place.
5. Keep built-in app IDs in the `builtin:<slug>` namespace.
6. Add `composition.json` only for composed workflow fixtures; keep its workspace keys and `widgetTypes` matched to `app.json`.
7. Run `npx nx run projects:check` to validate app seeds, categories, ownership and compositions.
8. Call `POST /api/dev/reset` or delete `tmp/local-backend/state.json` and restart the backend to reseed.

Synthetic changes to `configuration/apps/research-workspace/app.json` and `configuration/apps/portfolio-desk/app.json` show the pilot pattern.

## Shared composition fixtures

Shared composition fixtures live at `configuration/apps/<workflow-id>/composition.json` and are loaded by [compositions.mjs](../compositions.mjs).
Fixtures are validated both as composition definitions and as versioned `composition-export` documents before seeding.

1. Make the fixture folder name match `workflowId`.
2. Reference an existing `appId` from `configuration/apps` and an existing `ownerProjectId` from `configuration/projects`.
3. List only workspaces that exist on the referenced app.
4. Give every placement a stable `placementId` and keep `x`, `y`, `cols` and `rows` inside the 12-column grid.
5. Make every workspace `widgetTypes` entry have a placement, and every placement use a widget type listed by the workspace.
6. Add `requiredLinks` only for versioned messages that the publisher publishes and every subscriber subscribes to.
7. Use a wire version suffix such as `.v1` on every required message.
8. Run `npx nx run projects:check` and call `POST /api/dev/reset` after editing.

`PUT /api/compositions/:workflowId`, `POST /api/compositions/import` and `PUT /api/environments/:environment/compositions/:workflowId` validate the same rules before writing.

## Workflow-only project owners

Workflow-only project owners follow the same reviewed record pattern as other workflow fixtures.

1. Add `configuration/projects/<project-id>.json` with the workflow maintainer team, preview and development environments, explicit release approvers, the integration suite and support runbook.
2. Add `configuration/apps/<workflow-id>/app.json` and `composition.json` that reuse existing widget types and stable placement IDs.
3. Add the fixture team to the admin and analyst personas in [auth/mock-identity.mjs](../auth/mock-identity.mjs) when the workflow authoring flow needs to exercise the new owner.
4. Run `npx nx run projects:sync-codeowners` and `npx nx run projects:check`; the reviewed app folder gets its owner project in CODEOWNERS.
5. Call `POST /api/dev/reset` before testing the new seeds and remember that `GET /api/environments/development/compositions` lists the seeded publications.

Launch gates and pilot measurements live in `configuration/launch-gates.json` and `configuration/measurements/pilot.json`; see [launch-gates.md](../../../configuration/docs/launch-gates.md) for their fields and validation rules.

## Composition authoring and publication API tests

Use the seeded fixtures and local personas to cover workflow maintainer authoring behavior:

1. Export a fixture with `GET /api/compositions/<workflow-id>/export`, then import it with `POST /api/compositions/import` using the current `expectedRevision`; assert `imported: false`, `unchanged: true` and no revision bump.
2. Import a changed placement with the current revision and assert the next revision; resend with a stale `expectedRevision` and assert `409`.
3. Sign in as `analyst` (workflow maintainer for `research-task-routing` and `client-reporting`) and publish `client-reporting` to `development`; assert the publication revision increments and the response records `definitionRevision` and `catalogueRevision`, while promoting the `portfolio-exposure` release pointer still returns `403`.
4. Disable a referenced widget with the admin personas, then publish a composition that requires it and assert `400`, `error`, `details` and that both the definition revision and publication revision stay unchanged.
5. Search `GET /api/catalogues/development/search` as `viewer` and assert hidden widgets are absent; filter by `publishes` and `domainId` as `analyst` and assert capability and ownership filters work.
6. Cover hidden or locked workspace and widget references in unit tests against `tools/local-backend/composition-state.mjs`, and assert no publication state changes after any rejected publish.

## Release descriptors and pointers

Release fixtures live under `configuration/releases/<project-id>/<release-id>.json`, environment pointers under `configuration/environments/<environment>/pointers.json`, and the host compatibility profile at `configuration/host/runtime-profile.json`.

1. Build the widget projects and publish immutable assets with `node tools/releases/publish-release.mjs --project <project-id> --version <semver> --evidence "<suite>|<command>" --write-descriptor` for a new release, or `--descriptor <path>` to publish an existing fixture.
2. Keep `testEvidence` entries passed and include every suite marked `integration: true` in the project record's `e2eSuites`.
3. Keep `remoteEntry` on an approved origin under `/releases/widgets/<project-id>/<widget-type>/<version>/remoteEntry.js` and keep its digest in sync with the published asset directory.
4. Keep pointer `revision` values positive and unique per project, and set `previousReleaseId` only to an existing release for the same project.
5. Run `npx nx run releases:check` and call `POST /api/dev/reset` after editing fixtures.
6. Add negative tests for stale pointer revisions (`409`), non-approver writes (`403`), incompatible descriptors (`400`) and disabled widget placeholder behavior.

## Access policies

Mock personas, groups and roles live in [auth/mock-identity.mjs](../auth/mock-identity.mjs), and the persisted policy model and seed live in [auth/access-policy.mjs](../auth/access-policy.mjs).
Access decisions use `visible`, `readOnly`, `locked`, and `hidden` levels with optional reasons and role/group selectors.

- Apps target `{ kind: "app", appId }`.
- Workspaces target `{ kind: "workspace", appId, workspaceKey }`.
- Widgets target `{ kind: "widget", widgetType, appId?, workspaceKey? }`; omit app scope for global widget rules.
- `visibleTo` is an optional allowlist; unmatched sessions resolve hidden.
- `rules` apply `readOnly`, `locked`, or `hidden` to selected roles and groups; hidden wins over locked, which wins over read-only.
- Admin writes use `GET/PUT/DELETE /api/access-policies` with `manageAccess` and `expectedRevision`; the admin Access tab and access dialogs use the same policy store.
- Reset backend state after changing seeded policies so sessions receive fresh access decisions.

## Capabilities and revision checks

- Only `workspace-admin` grants `manageApps`, `manageWorkspaces`, `manageWidgets` and `switchAppChannel`.
- App catalog writes require `manageApps`.
- Workspace catalog writes require `manageWorkspaces`.
- Workspace widget writes require `manageWidgets`.
- App channel writes require `switchAppChannel`.
- Composition writes, imports and publications require a workflow maintainer team from the composition owner project and an `expectedRevision`; publications also require `expectedPublicationRevision`.
- Missing capabilities or workflow maintainer teams return `403`, stale composition or publication revisions return `409`, and invalid payloads or unavailable, restricted or incompatible references return `400` without partial changes.

Add negative tests for `403`, `409` and `400` cases beside the happy path.
Use personas `admin`, `analyst` and `viewer` to cover full access, workflow maintainer access, member restrictions and viewer restrictions.

## Resetting local state

Use either reset path after changing seeds, compositions or access rules:

```sh
curl -X POST http://localhost:4400/api/dev/reset
```

or delete `tmp/local-backend/state.json` and restart the backend.
Run `npm run stop:local` before Playwright when fixture changes require fresh local servers.
