# Permissions and Identity

Use this reference when mapping app, workspace or widget permissions, adding user types, or recording permission GAPs.
Load `access-manager` for policy and identity implementation.

## Access levels and behavior

Levels are ordered from least to most restrictive: `visible`, `readOnly`, `locked`, `hidden`.
Effective decisions combine app, workspace, workspace-scoped widget and global widget decisions; the most restrictive wins.
Omitted policies default to visible; hidden wins over locked, which wins over readOnly.

- Hidden apps, workspaces and widgets are omitted from session reads and workspace views.
- An app whose workspaces all resolve hidden is omitted from the catalog.
- Locked apps and workspaces stay visible but cannot be opened.
- Locked widgets render a placeholder and their content is not mounted.
- readOnly propagates to widgets with an inert content boundary and management disabled.
- Hidden widgets are removed and leave their grid positions empty because layouts do not reflow.

## Policy model

Resources:

- app: app ID
- workspace: app ID and workspace key
- scoped widget: widget type plus app ID and workspace key
- global widget: widget type only

Policy fields:

- `resource`
- optional `visibleTo` allowlist of roles and groups; non-matching subjects resolve hidden
- optional `audienceReason`
- rules with `readOnly`, `locked` or `hidden`, roles or groups, and an optional reason
- widget resources may declare optional `features` keyed by feature key with `enabled` and `create`, `read`, `update`, and `delete` role or group allowlists; omitted feature entries default to enabled with all actions allowed

Policy IDs follow `app:<appId>`, `workspace:<appId>:<workspaceKey>`, `widget:<appId>:<workspaceKey>:<widgetType>` and `widget:<widgetType>`.
Admin policy writes require `manageAccess`, use `expectedRevision`, and reject stale revisions with `409`.

## Identity constraints

- `AuthSession` carries a singular `role`, plus `groups`, `teams`, `capabilities`, `access` and expiry.
- Policy role selectors are validated against `WORKSPACE_ROLES`; currently only `workspace-admin` exists.
- Groups are arbitrary fixture groups from `tools/local-backend/auth/oauth/mock-identity.mjs`.
- The current baseline has an `admin` persona with `workspace-admin`, group `showcase-admins`, and team `team-core`, plus a `tester` persona with role `tester`, group `showcase-testers`, and team `team-core`, with empty seeded access policies.
- Showcase `USER_ROLES` and role labels are a separate contract and must stay aligned with backend roles.
- Unknown roles receive no capabilities.
- Invalid role selectors in policies are dropped on normalization.

## Capabilities and action permissions

Platform capabilities are `manageWidgets`, `manageWorkspaces`, `manageApps`, `manageAccess` and `switchAppChannel`.
They are not per-app action permissions.

Widget feature CRUD permissions are expressed through widget resource `features` policies, passed to widgets in `WidgetHostInputs.features`, and enforced for registered gated widget-state slices by the local backend.
Other action-level requirements such as "may propose but not approve" or "may stress data but not select a fund" remain platform GAPs.
Never make widgets inspect role names directly.
Components must consume backend access decisions and platform capabilities, and UI filtering is not a security boundary.

## User-type guidance

- Prefer groups and access policies when the user only needs new visibility or readOnly rules.
- Register a new platform role only when different capabilities are required.
- Adding a non-admin role requires coordinated backend and showcase role contract changes, policy validation support, tests and documentation.
- Keep role and group IDs stable because policies reference them.
- Add personas, groups, teams and policies together and verify session claims and effective access.
- Applying identity fixture changes requires explicit confirmation and `access-manager` ownership.

## Access policy source of truth

- App permission requirements are recorded in the app document and App Plan or Change Plan.
- Reviewed seeded policies in `tools/local-backend/auth/access-policy/state.mjs` are the reproducible repository source for committed app access behavior.
- Admin UI or API edits are runtime exploration unless moved back into reviewed seeds.
- Policy writes use `expectedRevision` and reject stale writes with `409`.
- After changing seeds or fixtures, reset local backend state and verify effective access for every persona.

## GAPs to raise

Raise a GAP when requirements need:

- action-level authorization or per-role action enablement
- new personas, groups, teams or roles
- new or changed capabilities
- backend authorization for sensitive data that hidden UI cannot protect
- live role switching, role banners or denied-action events
- policy selectors for roles not registered in `WORKSPACE_ROLES`

Delegate policy and identity implementation to `access-manager`.
