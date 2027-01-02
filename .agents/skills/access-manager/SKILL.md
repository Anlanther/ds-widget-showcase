---
name: access-manager
description: Owns access levels, access policies, user personas, fixture groups, teams, roles, capabilities, session access decisions, access admin UI and backend enforcement. Use when adding or changing user types, roles, groups, personas, capabilities, visibility or read-only rules, hidden or locked resources, access policy seeds, admin access editing, denied-action behavior, or tests and documentation for permissions and identity.
---

# Access Manager

This skill owns the access model, persisted access policies, identity fixtures, roles, capabilities and session access decisions.
The guiding principle is that access decisions are computed by the backend and consumed by the showcase client; components never infer access from role or group names, and UI filtering is not a security boundary.

Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first.
Read `docs/adr/0007-state-persistence-auth-and-app-catalog.md`, `docs/adr/0014-persisted-access-policies-and-app-seeds.md` and `docs/adr/0016-single-admin-mock-identity-baseline.md` before changing policies, roles, personas, capabilities or session access.
Read `apps/showcase/docs/access-rules.md`, `apps/showcase/docs/auth-and-access.md` and `tools/local-backend/docs/local-backend.md` before editing access behavior or endpoints.
Read `tools/local-backend/docs/recipes.md` when changing seed fixtures, access rules or revision-check formats.
Read `configuration/docs/domain-onboarding.md` and use `domain-manager` when fixture teams or project ownership records change.
Use `app-creator` for app composition and permission requirements, `state-management` for client state ownership, `widget-manager` for widget access presentation, `showcase-host-manager` for host shell and host UI changes, `interop-manager` for host commands, `doc-manager` and `readme-manager` for docs and READMEs, and `adr-creator` for architecture decisions.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                      | Read when                                                                                                             |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `references/access-model.md`              | Changing access levels, policy schema, evaluation, policy routes, admin editing or access decision consumers.         |
| `references/identity-and-capabilities.md` | Changing personas, groups, teams, roles, capabilities, session claims, admin-only surfaces or user types.             |
| `references/user-and-policy-recipes.md`   | Adding a user type, role, persona, group or policy change, or verifying allowed, hidden, readOnly or locked outcomes. |

## 1. Classify the request

- Access level or policy schema change: follow `references/access-model.md`.
- Persona, group, team, role, capability or session change: follow `references/identity-and-capabilities.md`.
- New user type or permission rule change: follow `references/user-and-policy-recipes.md`.
- App-scoped policy needs: get the permission matrix from `app-creator` or the app document and apply the recipe.
- Host UI or shell chrome change: coordinate with `app-creator` GAP ownership and use `showcase-host-manager` when host features are in scope.
- Release authorization or approver changes: use `release-manager` and `domain-manager`, not this skill's policy model.

## 2. Change the model and fixtures

1. Update backend policy validation, evaluation, state or routes in `tools/local-backend/auth/access-policy/`, feature-gated widget-state validation in `tools/local-backend/features/widget-features.mjs` when a widget feature protects persisted state, and `tools/local-backend/auth/oauth/mock-identity.mjs` for persona or role changes.
2. Keep `WORKSPACE_ROLES` derived from the backend capability registry and keep showcase `USER_ROLES` and `USER_ROLE_LABELS` aligned; the current baseline has `workspace-admin` with full capabilities and `tester` with no capabilities, with `admin` and `tester` personas both in `team-core`.
3. Update client access models, services, persistence and admin UI under `apps/showcase/src/app/core/state/access*.ts`, `auth*.ts`, `features/access/`, and the access entry points in app cards and workspace sidebar.
4. Preserve revision checks and reject stale writes with `409`.
5. Preserve hidden filtering, locked mounting, readOnly propagation and capability checks at the backend write boundary.
6. Update seeded access policy state in `tools/local-backend/auth/access-policy/state.mjs` only for reviewed committed behavior; record runtime admin edits separately until moved to seeds.
7. Update the app permission matrix in `configuration/docs/app-<slug>.md` for affected apps through `app-creator` and `doc-manager`.
8. Preserve widget feature defaults, read-required write semantics, cleanup pruning exceptions, and fail-closed unresolved placement behavior when changing feature gating.

## 3. Keep identity and policies honest

- Keep one stable ID for each role, group, persona and team.
- Never rename a role or group referenced by policies without migrating all policy selectors.
- Never reference a role in a policy before registering it in backend role capabilities; invalid selectors are dropped on normalization.
- Use groups and access policies when only visibility or readOnly behavior changes, but add a role when a user type must not receive admin capabilities.
- Model widget feature enablement and CRUD action permissions as `features` on widget resource access policies with optional role and group allowlists; omitted entries default to enabled with all actions allowed and no implicit admin bypass exists.
- Propagate resolved widget feature access through `WidgetHostInputs.features` using `AccessService.widgetFeatureAccess()` and enforce gated widget-state slices at the backend read and write boundary through the widget feature registry.
- Keep `/api/me/workspace-widgets` writable by authenticated sessions so per-user placements exist for backend widget-type resolution; keep `manageWidgets` for admin layout editing and catalog operations.
- Non-widget or cross-domain action-level authorization remains a platform GAP; do not hide widgets based on hardcoded role names.
- Record undefined-action, denied-action or audit-log requirements as GAPs with options and owners.
- Do not grant an implicit admin bypass for policies.

## 4. Validate

Run the checks that match the change:

```sh
npx nx run local-backend:test
npx nx run-many -t lint -p local-backend,showcase --skip-nx-cache
npx nx run showcase:build
npx nx run projects:check
npm run test:tools
npm run docs:check
```

Run targeted Playwright coverage for access UI, session, admin tabs and policy behavior through `npm run test:e2e:plan` or `npm run test:e2e:affected`.
Reset local backend state after changing policies, personas, roles or fixtures with `POST /api/dev/reset` or by deleting `tmp/local-backend/state.json` and restarting.
Run `npm run stop:local` before showcase Playwright runs when backend code, seeds, fixtures or widget inventory changed.

Check before reporting:

1. Access levels and most-restrictive combination semantics are preserved.
2. Hidden resources are omitted, locked resources are not mounted, and readOnly resources are inert.
3. Policy role selectors only reference registered roles.
4. Session capabilities, access decisions, and widget feature permissions remain backend-computed and backend-enforced for gated widget-state slices.
5. Tests and docs cover every affected persona and policy outcome.
6. State reset or migration steps are reported clearly.
7. Run `showcase-rubric` at the end of the change and include its scores, blockers and core or owner requests in the report.

## 5. Report

- Request classification and decision summary.
- Access model, policy, identity, capability, session and UI changes with paths.
- Seeded policy changes versus runtime-only policy edits.
- New or migrated user types, roles, groups, personas and teams.
- GAPs for action-level authorization, audit, denied-action behavior or host features.
- App documents and docs updated.
- Validation commands run, state reset steps and anything unverified.
