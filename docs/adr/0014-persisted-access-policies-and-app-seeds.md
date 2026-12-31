# ADR 0014: Persisted Access Policies and Consolidated App Seeds

## Status

Accepted

## Scope

- `showcase`
- `local-backend`
- `access-control`
- `catalog`
- `configuration`
- `widget-host`
- `showcase-console`

## Context

Access rules lived in static `tools/local-backend/auth/access-rules.mjs` tables keyed by group names, with three levels (`visible`, `locked`, `hidden`) and no admin editing, persistence, role targeting, or global widget rules.
Workspace locks were not enforced at navigation, locked widgets still rendered interactive content, and seeded apps were split between four hardcoded definitions in `app-catalog.seed.mjs` and reviewed `configuration/apps/*/app.json` fixtures with different validation, ownership, composition, and deployment behavior.
The product needs admins to configure app and workspace visibility, read-only, and lock rules, hide or lock workspaces within apps, restrict Console Lab and `showcase-console` to admins, and present read-only widgets as truly non-mutating.

## Decision

### Access levels and policy model

- Use four levels: `visible`, `readOnly`, `locked`, and `hidden`, ordered `visible` < `readOnly` < `locked` < `hidden`; `combineAccess()` applies app, workspace, workspace-scoped widget, and global widget decisions with the most restrictive result winning.
- A `locked` app or workspace is visible but cannot be opened or activated; its content is not mounted.
- A `locked` widget renders a visible locked placeholder and its content is not mounted.
- A `readOnly` app or workspace opens and propagates read-only access to contained widgets.
- A `readOnly` widget renders with the `readOnly` host input, an inert read-only content boundary, a read-only frame indicator, disabled management, and suppressed host action forwarding.
- Policies target apps by app ID, workspaces by app ID and workspace key, and widgets by widget type with optional app/workspace scope; unscoped widget policies are global.
- Policies support both role and group selectors, an optional `visibleTo` allowlist, and `readOnly`/`locked`/`hidden` rules with reasons; hidden wins over locked, which wins over read-only, and unlisted resources default to visible.
- There is no implicit admin bypass for browsing; rules may target `workspace-admin` with an editor warning, while admin management reads and the admin-only Access tab remain unfiltered.

### Persistence, capability, and admin API

- Persist policies at `state.accessPolicies` as `{ schemaVersion, seeded, revision, policies }`, normalized on load, reseeded on reset, and pruned when apps or workspaces are deleted.
- Add the `manageAccess` capability to `workspace-admin` only.
- Expose `GET /api/access-policies`, `PUT /api/access-policies`, and `DELETE /api/access-policies/:policyId`; require `manageAccess`, validate targets and selectors, and enforce `expectedRevision` with `409`.
- Recompute effective access on every session validation and refresh the admin session and catalog visibility after policy mutation.
- Omit an app from the session catalog when all of its workspaces resolve hidden; never synthesize a default workspace.
- Preserve per-user state when resources disappear due to access filtering; prune only on real catalog deletion.

### Admin editing surfaces

- Provide one shared `AccessPolicyStore`, API client, and access editor dialog.
- Expose app and workspace access editing from app cards, workspace actions, and a guaranteed admin-only **Access** shell tab that lists the unfiltered catalog.
- Extend `@interop/interop` with `HostAccessAdminService` so the admin-only `showcase-console` widget can read unfiltered targets/policies and save workspace policies without importing host code or calling HTTP directly.
- Seed `builtin:console-lab` and the global `showcase-console` widget with `visibleTo: { roles: ["workspace-admin"] }`.
- Gate navigation lock host commands to admins and reject hidden or locked app/workspace targets in shell open paths and host commands.

### Consolidated app metadata

- Make `configuration/apps/<slug>/app.json` the single source for every seeded app, including the four core demo apps moved from `app-catalog.seed.mjs`; the seed module becomes a pure adapter adding timestamps and `origin: "builtin"`.
- Require `ownerProjectId` in every `app.json`, validate it against the project registry, make it match `composition.json.ownerProjectId` when a composition exists, and derive CODEOWNERS app-folder ownership from the app owner.
- Assign `showcase-examples` to the four demo apps and give app-only `portfolio-desk` an explicit owner.
- Keep `composition.json` optional and explicit: app-only fixtures remain valid, and composed fixtures must match the app workspace keys and `widgetTypes` during `projects:check`.
- Preserve existing app IDs, slugs, workspace keys, and composition/workflow identifiers so routes, user state, compositions, and access policies remain compatible.

## Alternatives considered

- **Static group-only rule tables edited in code** - rejected because admins need persisted, auditable configuration without code edits and role targeting is required for admin-only resources.
- **Admin implicit bypass of all policies** - rejected because rules must be testable against admins and Console Lab must be explicitly admin-only; a guaranteed unfiltered admin Access page prevents self-lockout instead.
- **Overloading `locked` for read-only behavior** - rejected because locked means inaccessible for apps and workspaces while read-only needs content rendered without mutations; explicit levels remove ambiguity.
- **UI-only read-only styling** - rejected because widgets must receive a host read-only contract and hosts must block mutation and management paths.
- **Moving only the demo app definitions into a second configuration file** - rejected because one `configuration/apps` source, one validation path, and one ownership model reduce drift and make deployment and metrics consistent.
- **Requiring compositions for every app folder** - rejected because simple demo apps need app metadata and ownership without workflow publication records.

## Consequences

- Access decisions support four levels, role/group targeting, global widget rules, and persisted admin edits; Console Lab and `showcase-console` are admin-only.
- Read-only resources are truly non-mutating in the host and UI; locked resources remain visible but inaccessible.
- Admin policy management is available from app cards, workspace actions, the Access tab, and the console widget.
- All seeded apps flow through reviewed `configuration/apps` fixtures with explicit owners and consistent validation; runtime app IDs and slugs stay stable.
- Policy writes and session refresh update catalog visibility without deleting user state for access-hidden resources.

## References

- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0008](./0008-project-ownership-workflows-compositions-and-lifecycle.md)
- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [access-rules.md](../../apps/showcase/docs/access-rules.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [shared-catalog.md](../../tools/local-backend/docs/shared-catalog.md)
- `tools/local-backend/auth/access-policy.mjs`
- `tools/local-backend/auth/access-policy-routes.mjs`
- `apps/showcase/src/app/core/state/access-policy.store.ts`
- `apps/showcase/src/app/features/access/access-page.ts`
- `configuration/apps/`
