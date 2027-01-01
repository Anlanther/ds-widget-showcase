# ADR 0011: Admin-Only Shell Tabs and Role Group Display

## Status

Accepted; the non-admin persona examples are superseded by [ADR 0016](./0016-single-admin-mock-identity-baseline.md).

## Scope

- `showcase`
- `shell`
- `access`
- `navigation`

## Context

Showcase previously kept the Apps and Lifecycle tabs visible to every signed-in role.
Lifecycle review is available to every authenticated session, so roles without `workspace-admin` could open the shell tab and its page.
The shell also exposed only the signed-in user's name in the user menu, leaving the active workspace role and session groups invisible.
Hiding admin-only tabs only in the template would leave direct URL navigation, host commands and route reconciliation able to activate hidden pages, so the shell navigation store needs the same access rule as the tab list.

## Decision

- Expose `AccessService.isWorkspaceAdmin`, derived from the session `role === "workspace-admin"`, and use that signal for shell tab visibility instead of checking role names in components or stores.
- Render the Apps tab for every signed-in role and render the Lifecycle tab only for workspace admins.
- Reject admin-only tab selection in `ShellNavigationStore`, redirect direct `/widget-lifecycle` navigation to `/apps`, and reconcile the active tab when the admin state changes.
- Keep the route segments and admin deep links reserved, and keep backend lifecycle endpoint authorization separate from the UI tab visibility rule.
- Show the signed-in workspace role label and every session group in the user menu as read-only disabled items derived from `AccessService.role()` and `AuthService.groups()`.

## Alternatives considered

- **Add a new backend capability for admin tab visibility** - rejected because the request names the workspace admin role and the existing session role already identifies it; adding a capability would expand the session contract without changing backend authorization.
- **Gate only the tab template** - rejected because direct URLs and navigation store actions could still activate hidden pages and leave the shell in an inconsistent state.
- **Show only the workspace role or only groups in the user menu** - rejected because the user requested both the singular role and complete group membership for session visibility.

## Consequences

- Non-admin sessions see only the Apps tab and are redirected to `/apps` when attempting to open Lifecycle URLs.
- Admin sessions retain their existing fixed tabs and route behavior.
- The user menu exposes the current workspace role and all session groups as non-interactive entries.
- Changing tab visibility rules later requires updating the shared admin-only tab helper, shell navigation store, tab list, tests and docs together.

## References

- [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md)
- [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md)
- [ADR 0008](./0008-project-ownership-widget-lifecycle-and-launch-gates.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md)
- [top-bar-controls.md](../../apps/showcase/docs/top-bar-controls.md)

- [widget-lifecycle.md](../../apps/showcase/docs/widget-lifecycle.md)
- `apps/showcase/src/app/core/state/access.service.ts`
- `apps/showcase/src/app/shell/state/shell-navigation.store.ts`
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/shell/utils/shell-menu-items.ts`
- `tests/shell/admin-tabs.spec.ts`
