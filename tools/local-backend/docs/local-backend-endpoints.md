# Local Backend Endpoints

This document lists the HTTP routes served by the local mock backend, their methods, and their access requirements.
Backend behavior, commands, roles, options, and devcontainer setup live in [local-backend.md](./local-backend.md), and shared record semantics live in [shared-catalog.md](./shared-catalog.md).

## Endpoints

| Method | Path                                                          | Purpose                                                                                                                                |
| ------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                                                 | Health check                                                                                                                           |
| GET    | `/api/oauth/personas`                                         | Mock personas for the authorize screen                                                                                                 |
| POST   | `/api/oauth/authorize`                                        | Validate an authorization request and return a code                                                                                    |
| POST   | `/api/oauth/token`                                            | Verify PKCE, create a session, and set the session cookie                                                                              |
| GET    | `/api/oauth/session`                                          | Validate the session cookie and return user, role, capabilities, groups, and access                                                    |
| POST   | `/api/oauth/revoke`                                           | Revoke the session and clear the cookie                                                                                                |
| GET    | `/api/admin/oauth/tokens`                                     | Read the current admin session's token set; requires the `workspace-admin` role and returns `404` when tokens are unavailable          |
| GET    | `/api/access-policies`                                        | Read all persisted access policies, revision, principals, and unfiltered app/workspace targets; requires `manageAccess`                |
| PUT    | `/api/access-policies`                                        | Upsert an app, workspace, or widget access policy with `expectedRevision`; requires `manageAccess`; returns `409` for stale revisions  |
| DELETE | `/api/access-policies/:policyId`                              | Delete a policy with `expectedRevision`; requires `manageAccess`                                                                       |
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
