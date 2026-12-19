# App Directory and Tabs

Showcase exposes a permanent Apps tab in the top `ds-tab-bar` that renders the app directory page.
[apps-directory.ts](../src/app/features/apps/apps-directory.ts) owns the search, category, and tag filters and renders every discovered app as a card with a name, description, tags, category, icon, and type.
App data comes from [widget-catalog.ts](../src/app/features/workbench/services/widget-catalog.ts), so adding a remote to [module-federation.manifest.json](../public/module-federation.manifest.json) adds it to the directory automatically.

## Tab bar behavior

[workbench.ts](../src/app/features/workbench/workbench.ts) keeps the closable workspace tabs in an `openTabs` signal seeded from [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts).
`APPS_TAB_ID` identifies the permanent Apps tab, which is always first in `tabItems` and has no close button.
Overview, Projects, and Team are mapped with `closable: true`.
Closing a workspace tab removes it from `openTabs`; when the closed tab was active, `onTabClose()` activates the next remaining tab, or the previous tab when closing the last one, and falls back to the Apps tab when no workspace tabs remain.
The Apps page renders without the workspace sidebar and its main region scrolls independently of the grid views.

## Search and discovery

The directory toolbar provides full-text search, category chips, and a multi-select tag filter.
Search matches app name, description, type, category, and tags case-insensitively.
Category chips filter by app `category`, and every selected tag must match one of the app's tags.
The summary updates with the filtered count, and Clear filters resets the search, category, and tag selections when filters are active.
The page shows loading, catalog error, empty catalog, and empty filter-result states, plus per-remote failure warnings with a retry action that calls `WidgetCatalog.reload()`.

## Card layout

Each app renders inside a `ds-card` with the metadata icon and icon tone, the app name as heading, and the app description as subheading.
The category appears in the card header action, tags appear as outline badges in the card body, and the app type appears in the footer with a code icon.
Cards wrap in a responsive auto-fill grid, so a large catalog stays scannable in dense and large density modes and in every token library and color scheme.

## Related code

- [apps-directory.ts](../src/app/features/apps/apps-directory.ts) - app directory component, filters, derived counts, and retry.
- [apps-directory.html](../src/app/features/apps/apps-directory.html) - toolbar, states, and card grid template.
- [apps-directory.scss](../src/app/features/apps/apps-directory.scss) - token-driven page, toolbar, state, and card grid styles.
- [workbench.ts](../src/app/features/workbench/workbench.ts) - open tab state, permanent Apps tab entry, and close handling.
- [workbench.html](../src/app/features/workbench/workbench.html) - tab bar bindings and Apps page switching.
- [tabs.ts](../../../libs/design-system/navigation/src/lib/tabs/tabs.ts) - `closable` tab support and the `tabClose` output.
- [state-management.md](./state-management.md) - state ownership and local filter state.
