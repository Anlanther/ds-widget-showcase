# ADR 0018: Open Apps as Route-Addressable Tabs

## Status

Accepted

Amended by [ADR 0020](./0020-persist-showcase-state-in-backend.md) for backend persistence of workspace widget edits.

## Date

2026-12-19

## Scope

- `showcase`
- App directory and shell navigation
- Workbench store

## Context

Showcase lists discovered widget apps as cards in the Apps directory and My Apps pages, but the cards were not actionable.
Users could not open an app from the directory, and there was no way to link directly to an app.
The shell kept open workspace tabs in local signals and used signal-based page switching, so the browser URL did not identify the active app.
[ADR 0017](./0017-separate-showcase-shell-and-group-tabs.md) already separated the shell from the workbench and noted that routing page types through Angular routes remained a possible follow-up.
The app name is the user-facing identity shown on cards, while the widget `type` is an internal catalog key that sometimes differs from the name, such as `Form controls` with type `controls`.

## Decision

Make each app card open a closable shell tab keyed by the app ID, and derive a kebab-case route slug from the app name for URL addressing.
`AppCardItem` carries the name-derived `slug` and, for catalog apps, the widget `type`.
`AppCard` renders an overlay open button with an accessible name above the card while keeping favourite and delete controls above the overlay, so inner controls do not open the app.
`AppsDirectory` and `MyApps` emit `openApp` events to `AppShell`.
`AppShell` creates one tab per app, activates the existing tab when that app is already open, and ensures catalog app tabs contain one instance of their widget through `WorkbenchStore.ensureWidgetFromDefinition()`.
Created app tabs open with an empty workspace so widgets can be added to them later.

Route `/kebab-app-name` opens or activates the matching app, checking catalog apps before created apps.
`/apps`, `/my-apps`, `/workspaces/<tab-id>`, and `/` map to the Apps directory, My Apps, non-default seeded workspace tabs, and the default Overview tab.
The shell parses the URL with `parseShellRoute()`, maps tabs to canonical paths with `routePathForTab()`, listens to `NavigationEnd`, and keeps the URL in sync when tabs change, open, or close.
`app.routes.ts` uses one wildcard route for the shell so Angular reuses the shell component and its open tab state across URL changes.
Unknown app slugs wait for catalog metadata before redirecting to `/`.

## Alternatives considered

- **Open an app tab with an imperative signal only and leave the browser URL unchanged** - rejected because app tabs would not be shareable or survive reload, and navigation state would remain duplicated in shell signals rather than owned by the router URL.
- **Add separate Angular route components for each app page** - rejected because the shell would be destroyed and recreated between routes, losing open tabs, and app definitions are discovered at runtime rather than statically.
- **Use the widget `type` as the route slug** - rejected because the requirement ties endpoints to the app name, and names such as `Form controls` or `Component showcase` should address as `form-controls` and `component-showcase`.
- **Make the whole interactive card a single button role** - rejected because favourite and delete buttons inside an interactive card create nested interactive controls, harming accessibility; the overlay open button keeps controls as siblings.
- **Scope opening to catalog apps only and leave created app cards inert** - rejected because created apps are app cards users expect to open into their own workspace.
- **Reuse seeded workspace tabs by app name, such as mapping `Team` to the seeded Team tab** - rejected because catalog app names are the source of app endpoints and can overlap seeded tab ids.

## Consequences

- App cards in Apps and My Apps open tabs, and reopening an already open app activates its existing tab without duplicating it.
- App names are addressable as kebab-case endpoints under `/`, with catalog apps taking precedence over created apps for matching slugs.
- Open tabs and the active page survive URL navigation because the shell stays mounted under the wildcard route.
- App-opened widgets use the route-scoped `WorkbenchStore`, so their layout and metadata last for the session and reset on reload.
- Reserved route segments `apps`, `my-apps`, and `workspaces` take precedence over app slugs with the same name.
- Unknown paths redirect to the default Overview tab at `/`.

## References

- [ADR 0017: Separate Showcase Shell and Group Tabs](./0017-separate-showcase-shell-and-group-tabs.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [shell.ts](../../apps/showcase/src/app/shell/shell.ts)
- [shell-routes.ts](../../apps/showcase/src/app/shell/utils/shell-routes.ts)
- [app-tab.ts](../../apps/showcase/src/app/shell/utils/app-tab.ts)
- [app-card.ts](../../apps/showcase/src/app/features/apps/components/app-card/app-card.ts)
- [workbench.store.ts](../../apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts)
