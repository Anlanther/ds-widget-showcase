# Auth Directory

The `auth/` directory owns authentication, mock personas, workspace roles and capabilities, persisted access policies and per-user state routes for the local backend.

## Purpose

- Issue and validate local OAuth sessions through opaque session references stored in backend state.
- Describe the mock personas, their workspace roles and the capability flags derived from each role.
- Persist, normalize, evaluate and administer access policies that filter apps, workspaces, compositions, releases and widgets per session.
- Serve the authenticated `/api/me/*` routes that read and write per-user state.

## Modules

- [mock-identity.mjs](../auth/mock-identity.mjs) defines the mock personas, looks up personas by ID, converts them to user profiles and maps workspace roles to capabilities.
- [mock-oauth.mjs](../auth/mock-oauth.mjs) creates and validates OAuth authorization codes and opaque sessions for the configured state.
- [oauth-routes.mjs](../auth/oauth-routes.mjs) serves `/api/health`, `/api/oauth/personas`, `/api/oauth/authorize`, `/api/oauth/token`, `/api/oauth/session`, `/api/admin/oauth/tokens` and `/api/oauth/revoke`.
- [user-routes.mjs](../auth/user-routes.mjs) serves the `/api/me/preferences`, `/api/me/workspace-widgets`, `/api/me/app-channels`, `/api/me/widget-state`, `/api/me/widget-collapse` and `/api/me/apps` routes with capability checks and normalization through [normalizers.mjs](../normalizers.mjs).
- [access-policy-model.mjs](../auth/access-policy-model.mjs) defines user roles, access levels, derived policy IDs and input validation.
- [access-policy-evaluation.mjs](../auth/access-policy-evaluation.mjs) builds effective access for a session from the persisted policy state.
- [access-policy-state.mjs](../auth/access-policy-state.mjs) normalizes, ensures and prunes persisted access-policy state when apps or workspaces are removed.
- [access-policy-seed.mjs](../auth/access-policy-seed.mjs) creates the seeded access-policy state.
- [access-policy.mjs](../auth/access-policy.mjs) is the facade over the access-policy model, seed, state and evaluation modules.
- [access-policy-routes.mjs](../auth/access-policy-routes.mjs) serves `GET` and `PUT /api/access-policies` and `DELETE /api/access-policies/:policyId` behind the `manageAccess` capability.
- [access-rules.mjs](../auth/access-rules.mjs) is a compatibility re-export of `buildEffectiveAccess` from [access-policy.mjs](../auth/access-policy.mjs).

## Tests

- [oauth-routes.test.mjs](../auth/oauth-routes.test.mjs) covers health, OAuth session and token routes.
- [access-policy.test.mjs](../auth/access-policy.test.mjs) covers access-policy model, normalization and evaluation behavior.
- [access-policy-routes.test.mjs](../auth/access-policy-routes.test.mjs) covers admin policy route validation and revisions.

## Boundaries

- Auth modules depend on [http](../http/http.mjs), [normalizers](../normalizers.mjs), [catalog.mjs](../catalog.mjs), [composition-state.mjs](../composition-state.mjs) and [state/state-store.mjs](../state/state-store.mjs).
- Other concern folders consume auth helpers for session and access checks instead of implementing their own policy logic.
- Route tables are composed into the request handler in [http/request-handler.mjs](../http/request-handler.mjs).
