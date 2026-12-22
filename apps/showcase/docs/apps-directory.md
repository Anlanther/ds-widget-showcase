# App Directory and Tabs

Showcase exposes two permanent tabs in the top `ds-tab-bar`: Apps and My Apps.
Both tabs stay first in the tab bar and have no close button.
[apps-directory.ts](../src/app/features/apps/apps-directory.ts) owns the search, category, and tag filters and renders every available app as a card with a name, description, tags, category, icon, and footer label.
Apps are explicit: built-in apps live in [built-in-apps.constants.ts](../src/app/features/apps/constants/built-in-apps.constants.ts) and created apps live in user app state.
Each built-in app declares one or more workspaces with a stable key, label, icon, description, and widget type list.
`WidgetCatalog` supplies widget metadata for placement in workspaces, not app cards.
`Interopability Test` places `send-message`, `receive-message`, and `message-logger` together in one workspace.
`Console Lab` declares `Console` and `Activity` workspaces, automatically placing `showcase-console` in `Console` and the messaging widgets in `Activity`.
`Orders` declares an `Orders` workspace that automatically places `core-grid`, demonstrating the shared AG Grid toolkit with persisted widget state.
Clicking an app card opens the app in a closable workspace tab, and opening an app whose tab is already open activates that tab.
Hidden apps are filtered out of the directory and My Apps pages, while locked apps stay visible as disabled cards with a lock reason; see [auth-and-access.md](./auth-and-access.md).

## Showcase feature layout

[shell.ts](../src/app/shell/shell.ts) is the application shell: it owns the top `ds-tab-bar`, top-bar controls, tab open and close state, and page switching.
The shell composes `features/apps` and `features/workbench` as peer features, so the Apps and My Apps pages are not nested inside the workbench feature.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab inside the workbench feature, and shared remote metadata discovery lives in `core/federation/`.

## Tab bar behavior

[shell.ts](../src/app/shell/shell.ts) keeps the closable workspace tabs in an `openTabs` signal initialized from [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts), which is currently an empty `WORKSPACE_TABS` list, so tabs are opened from app cards rather than seeded at startup.
`APPS_TAB_ID` and `MY_APPS_TAB_ID` in [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) identify the permanent Apps and My Apps tabs, which are always first in `tabItems` and have no close button.
App tabs are mapped with `closable: true`, and the default tab falls back to Apps when `WORKSPACE_TABS` is empty, so `/` activates the Apps directory.
The tabs are visually segregated in the tab bar with `DsTabItem.group`: Apps and My Apps use the shared `fixed` group, and workspace tabs use the `workspaces` group.
`ds-tabs` renders a divider between adjacent tabs whose group differs, so the permanent directory tabs stay distinct from workspace tabs.
Closing a workspace tab removes it from `openTabs`; when the closed tab was active, `onTabClose()` activates the next remaining tab, or the previous tab when closing the last one, and falls back to the Apps tab when no workspace tabs remain.
Open workspace tabs stay mounted and hidden rather than being destroyed when another tab is active, so their widgets keep their state and app channel subscriptions; closing a tab destroys its workspace page.
The Apps and My Apps pages render without the workspace sidebar and their main region scrolls independently of the grid views.

## Search and discovery

The directory toolbar provides full-text search, category chips, and a multi-select tag filter.
Search matches app name, description, footer label, category, and tags case-insensitively.
Category chips filter by app `category`, and every selected tag must match one of the app's tags.
The summary updates with the filtered count, and Clear filters resets the search, category, and tag selections when filters are active.
The page shows empty app and empty filter-result states.

## Card layout

Each app renders through the shared [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) component inside an interactive `ds-card` with the app icon and icon tone, the app name as heading, and the app description as subheading.
The card click emits `open` and its accessible label is `Open <app name>`, or `<app name> is locked` when the card is locked.
The category appears in the card header action next to a favourite star toggle, tags appear as outline badges in the card body, and the footer label and icon describe the app kind.
Locked cards disable the card and show the lock reason, suggested cards show a reason line, and removable created apps show a delete action in the footer.
The favourite and delete controls sit inside the card chrome and remain independently clickable without opening the app.
Cards wrap in a responsive auto-fill grid, so a large app list stays scannable in dense and large density modes and in every token library and color scheme.
On mobile, cards fill the available width, the toolbar stacks below `md`, and card actions such as favourite, delete, and open use touch-sized hit areas from the design system.
The search and tag filters stack below `md` so the toolbar does not scroll horizontally.

## Opening apps and routes

[app-card.model.ts](../src/app/features/apps/models/app-card.model.ts) derives each card `slug` from the app name with [kebab-case.ts](../src/app/core/utils/kebab-case.ts), so `Interopability Test` becomes `interopability-test`.
Built-in cards list every widget type they place in `widgetTypes`, and created app cards leave `widgetTypes` empty.
[AppsDirectory](../src/app/features/apps/apps-directory.ts) and [MyApps](../src/app/features/apps/my-apps.ts) forward card `open` events through their `openApp` outputs to [shell.ts](../src/app/shell/shell.ts).
`AppShell.onOpenApp()` delegates to `ShellNavigationStore.openApp()`, which opens one closable tab per app keyed with the `app:` prefix from [app-tab.ts](../src/app/shell/utils/app-tab.ts).
The tab contains one workspace per app definition, with IDs of the form `app:<appId>:<workspaceKey>`; created apps open with a single empty default workspace.
Built-in apps ensure each configured widget type per workspace through `WorkbenchStore.ensureWidgetFromDefinition()` once widget catalog metadata is available.
The shell app route lookup does not consult `AccessService`, so a direct URL can still open an app tab; card clicks are blocked for locked apps and hidden apps are omitted from the lists.
When a tab for that app already exists, the shell activates it instead of adding a duplicate tab.

[shell-routes.ts](../src/app/shell/utils/shell-routes.ts) parses the browser URL and maps tabs back to canonical paths.
`/<kebab-app-name>` opens or activates the matching app, checking built-in apps then created apps; for example `/interopability-test` lands in the Interopability Test app.
`/apps` opens the Apps directory, `/my-apps` opens My Apps, `/workspaces/<tab-id>` is the fallback route for open non-app workspace tabs, and unknown paths redirect to `/`.
The shell listens to `NavigationEnd`, keeps the URL in sync when tabs change, open, or close, and uses one wildcard route in [app.routes.ts](../src/app/app.routes.ts) so the shell and its open tabs survive navigation.
Unknown app slugs redirect to `/`.

## My Apps tab

[my-apps.ts](../src/app/features/apps/my-apps.ts) renders the user-specific page with Favourites, Suggested for you, and Created by you sections.
[user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) is a route-scoped feature store provided alongside `WorkbenchStore` in [app.routes.ts](../src/app/app.routes.ts).
It owns the favourite app IDs and created apps, loads them through `resource()`, mutates them through intent methods, and persists them through [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts).
The persistence service validates backend responses and saves snapshots to `/api/me/apps`, scoped to the authenticated user by the backend session cookie.

Favourites store built-in app IDs as `builtin:<slug>` and created app IDs as `created:<uuid>`.
The star toggle is available on every app card in both the Apps directory and the My Apps tab, and toggling it updates the store immediately.
The Favourites section lists matching built-in and created apps sorted by name.

Suggested apps are computed in [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) from built-in apps that are not already favourites.
Each candidate scores three points for sharing a category with a favourite or created app and one point for each shared tag, then sorts by score and name and keeps up to four apps.
Cards show the strongest match as a reason such as `More in Messaging`, `Matches messaging`, or the fallback `You might also like`.
With no favourites or created apps, built-in apps show as `Good starting point`.

The Created by you section lists local apps made with the Create app dialog in [create-app-dialog.ts](../src/app/features/apps/components/create-app-dialog/create-app-dialog.ts).
The dialog collects a required name plus description, category, tags, icon, and icon tone, and the store saves the new app to the backend immediately.
Deleting a created app removes it from the list and clears its favourite entry if present.
The Favourites empty state links back to the Apps tab through the `openDirectory` output, which switches the active tab to `APPS_TAB_ID`.

## Related code

- [apps-directory.ts](../src/app/features/apps/apps-directory.ts) - app directory component, filters, derived counts, and app open events.
- [apps-directory.html](../src/app/features/apps/apps-directory.html) - toolbar, empty states, and card grid template.
- [built-in-apps.constants.ts](../src/app/features/apps/constants/built-in-apps.constants.ts) - built-in app definitions and the widget types they place.
- [apps-directory.scss](../src/app/features/apps/apps-directory.scss) - token-driven page, toolbar, state, and card grid styles.
- [my-apps.ts](../src/app/features/apps/my-apps.ts) - personal app page, favourites, suggestions, and created apps.
- [my-apps.html](../src/app/features/apps/my-apps.html) - personal app sections, empty states, and create app dialog host.
- [my-apps.scss](../src/app/features/apps/my-apps.scss) - token-driven section, empty state, and card grid styles.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) - shared app card with open overlay action, category badge, favourite toggle, tags, footer, and optional delete action.
- [create-app-dialog.ts](../src/app/features/apps/components/create-app-dialog/create-app-dialog.ts) - create app form dialog.
- [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) - route-scoped favourites and created apps state.
- [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) - validated backend reads and writes.
- [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) - scoring and reason strings for suggested apps.
- [shell.ts](../src/app/shell/shell.ts) - open tab state, app opening, URL sync, permanent Apps and My Apps tab entries, tab groups, and close handling.
- [shell-routes.ts](../src/app/shell/utils/shell-routes.ts) - URL parsing and canonical tab route paths.
- [app-tab.ts](../src/app/shell/utils/app-tab.ts) - app tab and workspace IDs and tab creation.
- [shell-tab.model.ts](../src/app/shell/models/shell-tab.model.ts) - shell tab type with optional app slug and widget types.
- [kebab-case.ts](../src/app/core/utils/kebab-case.ts) - shared app name slug conversion.
- [shell.html](../src/app/shell/shell.html) - tab bar bindings and peer page switching.
- [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) - permanent tab IDs and tab group values.
- [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) - active workspace tab page, workspace selection, and widget handlers.
- [tabs.ts](../../../libs/design-system/navigation/src/lib/tabs/tabs.ts) - `closable`, `group` divider, and `tabClose` support.
- [auth-and-access.md](./auth-and-access.md) - app access filtering, locked cards, and session capabilities.
- [state-management.md](./state-management.md) - state ownership and local filter state.
