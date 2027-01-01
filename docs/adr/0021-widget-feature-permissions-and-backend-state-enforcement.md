# ADR 0021: Widget Feature Permissions and Backend Widget-State Enforcement

## Status

Accepted

## Date

2027-01-02

## Scope

- `access-control`
- `widgets`
- `shared-widget-contract`
- `local-backend`
- `showcase-host`
- `documentation`

## Context

Widgets need admin-controlled feature switches and CRUD-style action permissions, starting with saved filter snapshots in `core-filter`.
The existing access policy model only supports visibility, readOnly, locked, and hidden levels for apps, workspaces, and widgets.
Platform capabilities such as `manageWidgets` and `manageAccess` are global and are not per-app or per-widget action permissions.
The access-manager guidance treats action-level authorization as a platform GAP.
Widget persisted state is stored generically through `/api/me/widget-state` and the backend previously did not inspect widget payloads or gate writes by feature permissions.
Widgets only received a `readOnly` host input, so there was no way to pass admin-configured feature access into a remote widget.
The host also persisted default workspace widgets through `/api/me/workspace-widgets` for every signed-in user while that endpoint required `manageWidgets`, which would block non-admin users and would leave the backend unable to resolve widget types for placement state.

## Decision

- Extend widget resource access policies with an optional `features` map keyed by feature key, containing `enabled` and optional CRUD action allowlists of roles and groups.
- Default omitted feature entries to enabled with all actions allowed, keep `enabled: false` authoritative, and combine scoped and global widget feature policies with the most restrictive result.
- Require `read` permission for snapshot visibility and compute write actions as `enabled && read && action && !readOnly`.
- Declare widget features in widget metadata so admin surfaces can discover feature keys, labels, descriptions, and actions without hardcoding widget types.
- Add optional `features` to `WidgetHostInputs`, bump `WIDGET_HOST_CONTRACT_VERSION` to `2.1.0`, and have the showcase host resolve effective feature access through `AccessService` for workspace and dialog widget placements.
- Enforce feature-gated persisted widget state at the local backend `/api/me/widget-state` read and write boundary using a backend registry of gated state slices.
- Resolve widget types for persisted state by looking up the widget placement UUID in the user's `workspaceWidgets` record, and fail closed for gated local keys when a placement cannot be resolved.
- Classify gated snapshot slice changes as create, read, update, or delete, allow active snapshot id changes with read access, and treat removal of every state slice for a placement as cleanup pruning rather than snapshot deletion.
- Allow authenticated per-user writes to `/api/me/workspace-widgets` so non-admin users can persist their workspace layout and the backend can resolve widget placements; keep `manageWidgets` for admin editing and catalog operations.
- Keep admin policy editing revision-checked with `409` stale write responses and extend the access editor dialog with widget scope and a feature permission matrix.

## Alternatives considered

- **Keep action permissions as a widget-local convention with UI-only gating** - rejected because admin-set permissions must be enforced at the backend write boundary and UI filtering is not a security boundary.
- **Create a separate widget feature policy store and API** - rejected because it would duplicate access policy targeting, evaluation, revision checks, admin UI, and cleanup behavior.
- **Add per-widget feature fields to app or workspace policies instead of widget policies** - rejected because widget features belong to widget resources and need workspace-scoped and global widget targeting.
- **Pass feature permissions through interop messages or a global widget store** - rejected because feature access is host-computed session state and belongs in the host input contract consumed at widget mount.
- **Encode widget type in persisted widget-state keys** - rejected as a breaking key format change; resolving the placement through per-user workspace widget state avoids migrating every stored widget snapshot.
- **Keep `manageWidgets` gating on `/api/me/workspace-widgets`** - rejected because the host persists default layouts for every user and backend feature enforcement needs per-user placement data for non-admin sessions.

## Consequences

- Widget feature policies are validated and evaluated with the existing access policy revision and persistence model.
- The backend rejects denied create, update, and delete operations on gated widget-state slices with `403` and strips unreadable gated slices from `GET /api/me/widget-state`.
- `GET /api/me/widget-state` responses can omit slices that exist in stored user state; clients must treat missing slices as unavailable state.
- Dialog-rendered widgets receive feature access through the widget dialog instance, while widgets with transient dialog state hide placement-scoped feature controls.
- Widget state writes for gated slices require a persisted placement record; tests and local fixtures must save workspace widgets before expecting gated state round trips.
- Policy administrators can target roles and groups per feature action, and no implicit admin bypass is added.
- Future widgets can register gated state slices in the backend registry and declare matching feature metadata.

## References

- [ADR 0003](./0003-widget-remotes-contract-and-interop.md)
- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0014](./0014-persisted-access-policies-and-app-seeds.md)
- [ADR 0022](./0022-saved-filter-snapshots-per-widget-placement.md)
- [access-rules.md](../../apps/showcase/docs/access-rules.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `tools/local-backend/features/widget-features.mjs`
- `tools/local-backend/auth/access-policy/evaluation.mjs`
- `apps/showcase/src/app/core/state/access.service.ts`
- `.agents/skills/access-manager/SKILL.md`
