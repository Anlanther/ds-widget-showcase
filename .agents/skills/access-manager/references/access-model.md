# Access Model

Use this reference when changing access levels, policy schema, evaluation, endpoints, admin editing or client access decisions.

## Levels and combination

Levels are ordered from least to most restrictive: `visible`, `readOnly`, `locked`, `hidden`.
`combineAccess()` keeps the most restrictive decision along the chain: app, workspace, workspace-scoped widget and global widget.
Omitted policies default to visible.
Hidden wins over locked, which wins over readOnly.

## Policy resources and IDs

Resources:

- app: app ID, policy ID `app:<appId>`
- workspace: app ID and workspace key, policy ID `workspace:<appId>:<workspaceKey>`
- scoped widget: widget type plus app ID and workspace key, policy ID `widget:<appId>:<workspaceKey>:<widgetType>`
- global widget: widget type only, policy ID `widget:<widgetType>`

## Policy fields

- `resource`
- optional `visibleTo` selector with roles and groups; a subject matching no selected role or group resolves hidden
- optional `audienceReason` used as the hidden reason for `visibleTo`
- `rules`: array of restricted decisions with `level` in `readOnly`, `locked` or `hidden`, at least one role or group selector, and optional `reason`
- `features` on widget resources: map of feature key to `{ enabled, actions? }`, where actions map `create`, `read`, `update`, and `delete` to optional role and group allowlists; omitted feature entries default to enabled with all actions allowed, and `read` is required for write actions

Policies match both roles and groups.
There is no implicit admin bypass in evaluation.

## Effective decision behavior

- Hidden apps, workspaces and widgets are omitted from session and catalog reads.
- An app whose workspaces all resolve hidden is omitted from the catalog.
- Locked apps and workspaces stay visible but cannot be opened or activated.
- Locked widgets render a visible placeholder and content is not mounted.
- readOnly propagates to widgets with an inert content boundary, component feature write actions disabled, and management disabled.
- Widget feature permissions are resolved through `AccessService.widgetFeatureAccess()`, passed in `WidgetHostInputs.features`, and enforced by the backend for registered gated widget-state slices.
- Hidden widgets are omitted from the widget menu and workspace grid; remaining widgets keep their saved layout positions.

## Persistence, endpoints and admin UI

- Policies persist in backend state at `state.accessPolicies` as `{ schemaVersion, seeded, revision, policies }`.
- State normalizes on load, reseeds on reset, and prunes policies when apps or workspaces are removed.
- Seed state lives in `tools/local-backend/auth/access-policy/state.mjs`.
- `GET /api/access-policies`, `PUT /api/access-policies` and `DELETE /api/access-policies/:policyId` require `manageAccess`.
- Writes validate targets and selectors and enforce `expectedRevision`; stale writes return `409`.
- Effective access is recomputed on every session validation and refreshed after policy mutations.
- Admin management reads are unfiltered and list all policies, roles, groups, apps and workspaces.
- Admin editing lives in the Access shell tab and the shared access editor dialog opened from app cards and workspace actions.
- Client access decisions are consumed through `AccessService`; components do not read role or group names to compute access.

## Validation focus

Test:

- visible, readOnly, locked and hidden outcomes
- app-to-workspace and workspace-to-widget combination
- scoped widget versus global widget precedence
- `visibleTo` allowlists and `audienceReason`
- role and group selectors
- stale revision `409`
- missing `manageAccess` `403`
- stale attempts to open hidden or locked resources
- state reset and persistence normalization
