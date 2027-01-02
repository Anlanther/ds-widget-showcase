# User and Policy Recipes

Use these recipes when adding user types or changing permission rules over time.
Follow `app-creator` for the app permission matrix and `access-manager` for implementation.

## Recipe: add a user type with visibility or readOnly differences

1. Record the persona, groups, intended app and workspace visibility, and allowed or restricted actions in the app document and Change Plan.
2. Check whether an existing registered role fits.
   Today only `workspace-admin` exists; a user type that must not manage apps, workspaces, widgets or access needs a new role with explicit capabilities.
3. Prefer groups plus access policies when only resource visibility or readOnly behavior differs.
4. Add or extend the persona, groups and teams in `tools/local-backend/auth/oauth/mock-identity.mjs`.
5. Add or extend role capabilities and showcase `USER_ROLES` and `USER_ROLE_LABELS` when a new role is needed.
6. Add access policy entries targeting the app, workspaces and widgets:
    - use `visibleTo` to omit whole apps or workspaces for users outside the audience
    - use `rules` with `readOnly`, `locked` or `hidden` for targeted restrictions
    - use widget policy `features` with `enabled` and CRUD action allowlists for widget feature permissions, remembering that omitted entries allow all and `read` gates write actions
    - include reasons for hidden or locked outcomes
7. Update the app document permission matrix.
8. Add or update tests for allowed, hidden, readOnly and locked outcomes and session claims.
9. Reset local backend state and verify each persona.

## Recipe: add a new role with capabilities

1. Confirm the user type needs different platform capabilities rather than only visibility differences.
2. Add the role to `WORKSPACE_ROLE_CAPABILITIES` in `mock-identity.mjs` with all capability flags explicit.
3. Keep `WORKSPACE_ROLES` derived from the registry and do not duplicate the list.
4. Align showcase `USER_ROLES` and `USER_ROLE_LABELS` in `apps/showcase/src/app/core/state/access.model.ts`.
5. Update persona records, session validation, access policy tests and admin-only tab behavior.
6. Update policy selectors that must reference the new role.
7. Update `auth-and-access.md`, `access-rules.md`, local backend docs and any admin UI docs.
8. Run `npx nx run local-backend:test`, targeted lint/build and relevant Playwright coverage.
9. Reset local backend state.

## Recipe: add or change a policy seed

1. Decide whether the change is reviewed source behavior or runtime admin exploration.
2. For committed behavior, edit `tools/local-backend/auth/access-policy/state.mjs` with the full policy record.
3. Keep resource IDs and policy IDs consistent with `policyIdForResource`.
4. Use registered roles only; use fixture groups that exist in personas.
5. Preserve revision consistency and reset expectations.
6. Update the app document and relevant docs.
7. Add tests for policy normalization, evaluation and mutation conflicts.
8. Run `npx nx run local-backend:test`.
9. Reset local backend state and verify effective access through the session.

## Recipe: change an existing policy safely

1. Find every policy and persona affected by the role, group, app, workspace or widget change.
2. Avoid renaming role or group IDs referenced by policies; migrate selectors in the same change when unavoidable.
3. Update only the targeted policy records; do not overwrite unrelated policies.
4. Verify expected revision checks and update tests for stale writes.
5. Reset state after changing seeds and verify each persona's effective access.

## Verification checklist

- Hidden resources are absent from session catalog reads and workspace views.
- Locked apps and workspaces cannot be opened; locked widgets render placeholders.
- readOnly resources open with inert content and management disabled.
- `visibleTo` non-matching subjects resolve hidden with the audience reason.
- Session capabilities match the role registry.
- Admin-only tabs and routes behave correctly for every role.
- Stale attempts to open non-entitled resources are rejected by host paths.
- App documents and docs are current.
- State reset steps are reported.
