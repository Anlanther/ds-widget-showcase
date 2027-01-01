# My Apps View

This document covers the My apps view, per-user favourites, and suggested apps.
Directory display, search, and cards live in [apps-directory.md](./apps-directory.md), and admin app management lives in [app-management.md](./app-management.md).

## My apps view

[apps-page.ts](../src/app/features/apps/apps-page.ts) renders the secondary `ds-tabs` for Directory and My apps inside the permanent Apps tab and keeps both child views mounted with `hidden` and `inert`, so Directory filters and My apps state survive switching views.
The view selection is route-backed in `ShellNavigationStore`, follows `/apps` and `/apps/my-apps`, and the My apps view is deep-linkable and preserved when returning to the Apps tab.
[my-apps.ts](../src/app/features/apps/my-apps.ts) renders the user-specific view with Favourites and Suggested for you sections, and the header summary counts favourites and available apps.
The page reads visible apps from `AppCatalogStore` and per-user favourites from [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts), both route-scoped stores provided in [app.routes.ts](../src/app/app.routes.ts).
`UserAppsStore` owns only favourite app IDs, loads them through `resource()`, mutates them through `toggleFavourite()` and `removeFavourite()`, and persists them through [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts).
The persistence service validates backend responses and saves `{ favouriteAppIds }` snapshots to `/api/me/apps`, scoped to the authenticated user by the backend session cookie.

Favourites store catalog app IDs such as `core-dashboard` and generated UUIDs.
The star toggle is available on every app card in both the Directory and My apps views, and toggling it updates the store immediately.
The Favourites section lists matching visible catalog apps sorted by name, and deleting an app removes its ID from every user's favourites.

Suggested apps are computed in [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) from visible catalog apps that are not already favourites.
Each candidate scores three points for sharing a category with a favourite app and one point for each shared tag, then sorts by score and name and keeps up to four apps.
Cards show the strongest match as a reason such as `More in Messaging`, `Matches messaging`, or the fallback `You might also like`.
With no favourites, visible catalog apps show as `Good starting point`; the empty state explains whether no apps are available or every available app is already favourited.
The Favourites empty state links back to the Directory view through the `openDirectory` output, which AppsPage turns into a Directory view selection inside the Apps tab.

## Related code

- [my-apps.ts](../src/app/features/apps/my-apps.ts), [my-apps.html](../src/app/features/apps/my-apps.html), and [my-apps.scss](../src/app/features/apps/my-apps.scss) - personal app view, favourites and suggestions, empty states, and token-driven section and card grid styles.
- [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) and [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) - route-scoped favourites state and validated `/api/me/apps` reads and writes.
- [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) - scoring and reason strings for suggested apps.
- [app-access.ts](../src/app/features/apps/state/app-access.ts) - locked card decoration from effective access decisions.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) and [apps-page.ts](../src/app/features/apps/apps-page.ts) - shared app card actions and combined Apps tab host.
- [apps-view.model.ts](../src/app/features/apps/models/apps-view.model.ts), [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell-navigation.state.ts](../src/app/shell/state/shell-navigation.state.ts), [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md), and [auth-and-access.md](./auth-and-access.md) - route-backed view state, shared catalog decisions, and access filtering.
