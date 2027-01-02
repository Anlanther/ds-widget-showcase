# Auth Directory

The `auth/` directory owns authentication, mock personas, workspace roles and capabilities, persisted access policies and per-user state routes for the local backend, grouped into `oauth/`, `access-policy/` and `user/`.

## Purpose

- Issue and validate local OAuth sessions through opaque session references stored in backend state.
- Describe the mock personas, their workspace roles and the capability flags derived from each role.
- Persist, normalize, evaluate and administer access policies that filter apps, workspaces, releases and widgets per session.
- Serve the authenticated `/api/me/*` routes that read and write per-user state, including feature-gated widget-state reads and writes.

## Modules

### OAuth (`auth/oauth/`)

- [mock-identity.mjs](../auth/oauth/mock-identity.mjs) defines the `admin` and `tester` personas, looks up personas by ID, converts them to user profiles and maps workspace roles (`workspace-admin` and `tester`) to capabilities.
- [mock-oauth.mjs](../auth/oauth/mock-oauth.mjs) creates and validates OAuth authorization codes and opaque sessions for the configured state.
- [oauth-routes.mjs](../auth/oauth/oauth-routes.mjs) serves `/api/health`, `/api/oauth/personas`, `/api/oauth/authorize`, `/api/oauth/token`, `/api/oauth/session`, `/api/admin/oauth/tokens` and `/api/oauth/revoke`.

### Access policy (`auth/access-policy/`)

- [model.mjs](../auth/access-policy/model.mjs) defines user roles, access levels, derived policy IDs and input validation.
- [features.mjs](../auth/access-policy/features.mjs) normalizes widget feature policies and CRUD action allowlists.
- [evaluation.mjs](../auth/access-policy/evaluation.mjs) builds effective access including widget feature decisions for a session from the persisted policy state.
- [feature-evaluation.mjs](../auth/access-policy/feature-evaluation.mjs) evaluates feature entries and resolves effective widget feature access with access levels.
- [state.mjs](../auth/access-policy/state.mjs) creates the seeded policy state and normalizes, ensures and prunes persisted access-policy state when apps or workspaces are removed.
- [routes.mjs](../auth/access-policy/routes.mjs) serves `GET` and `PUT /api/access-policies` and `DELETE /api/access-policies/:policyId` behind the `manageAccess` capability.

### User state (`auth/user/`)

- [user-routes.mjs](../auth/user/user-routes.mjs) serves the `/api/me/preferences`, `/api/me/workspace-widgets`, `/api/me/app-channels`, `/api/me/widget-state`, `/api/me/widget-collapse` and `/api/me/apps` routes with capability checks and normalization through [normalizers/user.mjs](../normalizers/user.mjs), [normalizers/widgets.mjs](../normalizers/widgets.mjs) and [normalizers/workspace-widgets.mjs](../normalizers/workspace-widgets.mjs); `/api/me/widget-state` delegates feature-gated slice filtering and write validation to [features/widget-features.mjs](../features/widget-features.mjs).
- Feature-gated widget state lives in `tools/local-backend/features/` with its own registry, key parsing, read filtering, write validation, and tests.

## Tests

- [oauth-routes.test.mjs](../auth/oauth/oauth-routes.test.mjs) covers health, OAuth session and token routes.
- [access-policy.test.mjs](../auth/access-policy/access-policy.test.mjs) covers access-policy model, normalization and evaluation behavior.
- [routes.test.mjs](../auth/access-policy/routes.test.mjs) covers admin policy route validation and revisions.

## Boundaries

- Auth modules depend on [http](../http/http.mjs), [normalizers](../normalizers/user.mjs), [catalog.mjs](../catalog.mjs) and [state/store.mjs](../state/store.mjs).
- Other concern folders consume auth helpers for session and access checks instead of implementing their own policy logic.
- Route tables are composed into the request handler in [http/request-handler.mjs](../http/request-handler.mjs).
