# App Directory and Tabs

Showcase exposes two permanent tabs in the top `ds-tab-bar`: Apps and My Apps.
Both tabs stay first in the tab bar and have no close button.
[apps-directory.ts](../src/app/features/apps/apps-directory.ts) owns the search, category, and tag filters and renders every discovered app as a card with a name, description, tags, category, icon, and type.
App data comes from [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts), so adding a remote to [module-federation.manifest.json](../public/module-federation.manifest.json) adds it to the directory automatically.

## Showcase feature layout

[shell.ts](../src/app/shell/shell.ts) is the application shell: it owns the top `ds-tab-bar`, top-bar controls, tab open and close state, and page switching.
The shell composes `features/apps` and `features/workbench` as peer features, so the Apps and My Apps pages are not nested inside the workbench feature.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab inside the workbench feature, and shared remote metadata discovery lives in `core/federation/`.

## Tab bar behavior

[shell.ts](../src/app/shell/shell.ts) keeps the closable workspace tabs in an `openTabs` signal seeded from [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts).
`APPS_TAB_ID` and `MY_APPS_TAB_ID` in [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) identify the permanent Apps and My Apps tabs, which are always first in `tabItems` and have no close button.
Overview, Projects, and Team are mapped with `closable: true`.
The three page types are visually segregated in the tab bar with `DsTabItem.group`: Apps uses the `apps` group, My Apps uses the `personal` group, and workspace tabs use the `workspaces` group.
`ds-tabs` renders a divider between adjacent tabs whose group differs, so the directory, personal, and workspace tabs stay distinct.
Closing a workspace tab removes it from `openTabs`; when the closed tab was active, `onTabClose()` activates the next remaining tab, or the previous tab when closing the last one, and falls back to the Apps tab when no workspace tabs remain.
The Apps and My Apps pages render without the workspace sidebar and their main region scrolls independently of the grid views.

## Search and discovery

The directory toolbar provides full-text search, category chips, and a multi-select tag filter.
Search matches app name, description, type, category, and tags case-insensitively.
Category chips filter by app `category`, and every selected tag must match one of the app's tags.
The summary updates with the filtered count, and Clear filters resets the search, category, and tag selections when filters are active.
The page shows loading, catalog error, empty catalog, and empty filter-result states, plus per-remote failure warnings with a retry action that calls `WidgetCatalog.reload()`.

## Card layout

Each app renders through the shared [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) component inside a `ds-card` with the metadata icon and icon tone, the app name as heading, and the app description as subheading.
The category appears in the card header action next to a favourite star toggle, tags appear as outline badges in the card body, and the app type appears in the footer with a code icon.
Cards wrap in a responsive auto-fill grid, so a large catalog stays scannable in dense and large density modes and in every token library and color scheme.

## My Apps tab

[my-apps.ts](../src/app/features/apps/my-apps.ts) renders the user-specific page with Favourites, Suggested for you, and Created by you sections.
[user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) is a route-scoped feature store provided alongside `WorkbenchStore` in [app.routes.ts](../src/app/app.routes.ts).
It owns the favourite app IDs and created apps, mutates them through intent methods, and persists them through [user-apps.storage.ts](../src/app/features/apps/state/user-apps.storage.ts).
The storage helper validates stored values, ignores restricted-context storage errors, and uses the `showcase-favourite-apps` and `showcase-created-apps` `localStorage` keys.

Favourites store catalog app IDs as `catalog:<type>` and created app IDs as `created:<uuid>`.
The star toggle is available on every app card in both the Apps directory and the My Apps tab, and toggling it updates the store immediately.
The Favourites section lists matching catalog and created apps sorted by name.

Suggested apps are computed in [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) from catalog apps that are not already favourites.
Each candidate scores three points for sharing a category with a favourite or created app and one point for each shared tag, then sorts by score and name and keeps up to four apps.
Cards show the strongest match as a reason such as `More in Insights`, `Matches analytics`, or the fallback `You might also like`.
With no favourites or created apps, the first four catalog apps show as `Good starting point`.

The Created by you section lists local apps made with the Create app dialog in [create-app-dialog.ts](../src/app/features/apps/components/create-app-dialog/create-app-dialog.ts).
The dialog collects a required name plus description, category, tags, icon, and icon tone, and the store writes the new app to `localStorage` immediately.
Deleting a created app removes it from the list and clears its favourite entry if present.
The Favourites empty state links back to the Apps tab through the `openDirectory` output, which switches the active tab to `APPS_TAB_ID`.

## Related code

- [apps-directory.ts](../src/app/features/apps/apps-directory.ts) - app directory component, filters, derived counts, and retry.
- [apps-directory.html](../src/app/features/apps/apps-directory.html) - toolbar, states, and card grid template.
- [apps-directory.scss](../src/app/features/apps/apps-directory.scss) - token-driven page, toolbar, state, and card grid styles.
- [my-apps.ts](../src/app/features/apps/my-apps.ts) - personal app page, favourites, suggestions, and created apps.
- [my-apps.html](../src/app/features/apps/my-apps.html) - personal app sections, empty states, and create app dialog host.
- [my-apps.scss](../src/app/features/apps/my-apps.scss) - token-driven section, empty state, and card grid styles.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) - shared app card with category badge, favourite toggle, tags, footer, and optional delete action.
- [create-app-dialog.ts](../src/app/features/apps/components/create-app-dialog/create-app-dialog.ts) - create app form dialog.
- [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) - route-scoped favourites and created apps state.
- [user-apps.storage.ts](../src/app/features/apps/state/user-apps.storage.ts) - validated `localStorage` reads and writes.
- [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) - scoring and reason strings for suggested apps.
- [shell.ts](../src/app/shell/shell.ts) - open tab state, permanent Apps and My Apps tab entries, tab groups, and close handling.
- [shell.html](../src/app/shell/shell.html) - tab bar bindings and peer page switching.
- [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) - permanent tab IDs and tab group values.
- [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) - active workspace tab page, workspace selection, and widget handlers.
- [tabs.ts](../../../libs/design-system/navigation/src/lib/tabs/tabs.ts) - `closable`, `group` divider, and `tabClose` support.
- [state-management.md](./state-management.md) - state ownership and local filter state.
