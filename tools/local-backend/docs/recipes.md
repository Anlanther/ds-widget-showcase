# Local Backend Recipes

Use these recipes when adding fixtures, access rules or authenticated writes to the local mock backend.
For endpoint and state behavior, see [local-backend.md](./local-backend.md).

## Reviewed app seeds

Reviewed app seeds live under `configuration/apps/<workflow-id>/app.json` and are loaded by [app-catalog.seed.mjs](../app-catalog.seed.mjs).
Each seed declares a stable `id`, `slug`, `name`, `description`, `category`, `tags`, `icon`, `iconTone` and one or more `workspaces`.

1. Choose a folder name that matches the workflow ID.
2. Give every workspace a stable `key` and list the widget types it may place.
3. Keep built-in app IDs in the `builtin:<workflow-id>` namespace.
4. Run `npx nx run projects:check` to validate app seeds, ownership and compositions.
5. Call `POST /api/dev/reset` or delete `tmp/local-backend/state.json` and restart the backend to reseed.

Synthetic changes to `configuration/apps/research-workspace/app.json` and `configuration/apps/portfolio-desk/app.json` show the pilot pattern.

## Shared composition fixtures

Shared composition fixtures live at `configuration/apps/<workflow-id>/composition.json` and are loaded by [compositions.mjs](../compositions.mjs).

1. Make the fixture folder name match `workflowId`.
2. Reference an existing `appId` from `configuration/apps` and an existing `ownerProjectId` from `configuration/projects`.
3. List only workspaces that exist on the referenced app.
4. Give every placement a stable `placementId` and keep `x`, `y`, `cols` and `rows` inside the 12-column grid.
5. Make every workspace `widgetTypes` entry have a placement, and every placement use a widget type listed by the workspace.
6. Add `requiredLinks` only for versioned messages that the publisher publishes and every subscriber subscribes to.
7. Use a wire version suffix such as `.v1` on every required message.
8. Run `npx nx run projects:check` and call `POST /api/dev/reset` after editing.

`PUT /api/compositions/:workflowId` validates the same rules before writing.

## Access rules

Mock personas, groups and roles live in [mock-identity.mjs](../mock-identity.mjs), and access rules live in [access-rules.mjs](../access-rules.mjs).
Access decisions use `visible`, `locked` and `hidden` levels with optional reasons.

- App rules are keyed by the catalog app ID, for example `builtin:portfolio-desk`.
- Workspace rules are keyed by the full workspace ID, for example `app:builtin:research-workspace:research`.
- Widget rules are nested under the full workspace ID and keyed by widget type, for example `credit-ratings`.
- Use `hiddenFor` to remove an app, workspace or widget from the session view.
- Use `lockedFor` to keep an item visible but read-only in the session view.
- Keep legacy short keys only for legacy demo identifiers and prefer full IDs for new rules.

For example, hiding a research widget from viewers nests the widget entry under `app:builtin:research-workspace:research` with `hiddenFor: ["showcase-viewers"]`.
Reset backend state after changing rules so existing sessions receive fresh access decisions.

## Capabilities and revision checks

- Only `workspace-admin` grants `manageApps`, `manageWorkspaces`, `manageWidgets` and `switchAppChannel`.
- App catalog writes require `manageApps`.
- Workspace catalog writes require `manageWorkspaces`.
- Workspace widget writes require `manageWidgets`.
- App channel writes require `switchAppChannel`.
- Composition writes require `manageApps` and an `expectedRevision` that matches the stored revision.
- Missing capabilities return `403`, stale composition revisions return `409`, and invalid payloads or references return `400`.

Add negative tests for `403`, `409` and `400` cases beside the happy path.
Use personas `admin`, `analyst` and `viewer` to cover full access, member restrictions and viewer restrictions.

## Resetting local state

Use either reset path after changing seeds, compositions or access rules:

```sh
curl -X POST http://localhost:4400/api/dev/reset
```

or delete `tmp/local-backend/state.json` and restart the backend.
Run `npm run stop:local` before Playwright when fixture changes require fresh local servers.
