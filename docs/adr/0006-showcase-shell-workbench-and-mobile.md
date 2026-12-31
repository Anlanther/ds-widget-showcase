# ADR 0006: Showcase Shell, Workbench, and Mobile

## Status

Accepted

## Scope

- `showcase`
- `workbench`
- `shell`
- `grid`
- `design-system`
- `widget`
- `widget-frame`
- `local-backend`

## Context

Showcase hosts a permanent Apps tab with Directory and My apps views, admin-only Access and Lifecycle tabs, and closable workspace tabs, where users add, move, resize, collapse, and configure widgets per workspace.
Open apps and workspaces must stay mounted so hidden widgets keep receiving messages and preserving local state.
Workspaces need viewport-fit and optional scrolling layouts, free placement, compact phone behavior, and type-scoped collapse, while layout mode and metadata belong to shared workspace catalog configuration rather than per-user preferences.

## Decision

### Shell, grouped tabs, and app routes

- Use `angular-gridster2` on a 12-column grid, dragging only from `.widget-drag-handle`, resizing on east, south, and southeast edges, and `pushItems` to prevent overlap, with layout algorithms in pure `widget-layout.ts` helpers.
- Keep shell, layout, and selection state in route-scoped stores, and hydrate persisted workspace widgets before applying catalog widget types and discovered catalog metadata.
- Give `DsTabItem` an optional presentation-only `group` divider inside one `role="tablist"`, and group showcase tabs into `fixed` and `workspaces` under `AppShell` in `apps/showcase/src/app/shell/`; see [top-bar-controls.md](../../apps/showcase/docs/top-bar-controls.md).
- Keep `features/apps` and `features/workbench` as peer features, `WorkspacePage` owning workspace content, and shared federation metadata discovery in `core/federation/`.
- Open app cards as closable tabs keyed by app ID with kebab-case routes derived from the app name, reuse an open tab, and keep one widget instance per catalog app tab.
- Use one wildcard shell route, derive open tabs from ordered open app IDs in a route-scoped `ShellNavigationStore` and `AppCatalogStore.cards()`, key workspace selection by tab ID, reserve `apps`, `my-apps`, `access`, `widget-lifecycle`, and `workspaces` ahead of app slugs, and redirect `/` and unknown paths to `/apps`; `/apps/my-apps` is the My apps deep link and `/my-apps` its compatibility alias.
- Show Access and Lifecycle only to workspace admins and redirect other roles to Apps; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md) and [apps-directory.md](../../apps/showcase/docs/apps-directory.md).

### Keep open workbenches mounted

- Render every open tab's `WorkspacePage` and every workspace grid at once, hiding inactive panels with `hidden` and `inert`, so widget local state survives tab and workspace switches and resets only on tab close or reload; snackbars show only for the active workspace.
- Keep state debugging additive and dev-only: Angular DevTools first, `debugName` on reactive primitives, and a `__showcase` bridge behind `isDevMode()`; see [state-debugging.md](../../apps/showcase/docs/state-debugging.md).

### Workspace sidebar and metadata

- Build the workspace sidebar from design system primitives with an `Actions` section only for roles with management capabilities, the workspace list, and the app channel selector, resizable from `200` to `420` pixels (default `264`) through an accessible pointer and keyboard separator and collapsible to an icon rail, with state in a route-scoped `WorkspaceSidebarStore` that survives tab switches and resets on reload.
- Keep the floating widget menu controlled by the sidebar button, closable from its header, the sidebar button, or workspace selection, and draggable onto the active workspace in addition to click-to-add; see [workspace-sidebar.md](../../apps/showcase/docs/workspace-sidebar.md).
- Keep workspace metadata (label, icon, description, optional badge and variant) in the shared catalog, edited through the workspace editor and delete dialog, with clearing a badge clearing its variant; see [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md).

### Grid sizing, layout modes, and free placement

- Observe the grid host with `ResizeObserver`, coalesce with `requestAnimationFrame`, call `gridster.api.resize()` on size change, and recompute on visibility activation.
- Keep `CompactType.None` so intentional gaps and lower rows survive drag and drop while `pushItems` prevents overlap, and keep saved layouts in row and column units with no migration or compaction.
- Add `layoutMode: "fit" | "scroll"` to the shared workspace catalog record, defaulting to `"fit"` for new, existing, and seeded workspaces, changeable only with `manageWorkspaces`: fit mode (`GridType.Fit`) derives rows from the highest widget edge so widgets stretch to fill the viewport height without internal scrolling, while scroll mode (`GridType.VerticalFixed`) uses a 72 pixel fixed row height with a height-derived minimum row count and scrolls inside the grid with the shell, page, sidebar, and frames viewport-fixed.
- Keep the shell host at `100dvh` with `overflow: hidden`, constrain workspace and grid wrappers with `min-height: 0`, remove the grid's `480px` minimum height, keep the sidebar internally scrollable, and hide the layout-mode toggle in compact mode.
- Place widgets from the menu through a WorkspacePage-scoped transient pointer drag coordinator rather than native HTML5 drag or a new dependency, supporting mouse, touch, and pen with click-to-add, Escape, and outside drops; desktop previews and commits share `findNearestAvailableLayout()`, compact drops target the whole stack, and the docked compact menu hides during a drag; see [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md) and [workspace-compact-mobile.md](../../apps/showcase/docs/workspace-compact-mobile.md).

### Type-scoped widget collapse

- Store collapsed state per user keyed by stable widget type ID in a root `WidgetCollapseStore` persisted through an ungated `/api/me/widget-collapse` resource, hydrated during session initialization, and reset on logout.
- Expose `collapsible` and `collapsed` as host-owned frame state in `WorkspaceGrid` for every role and locked widgets; collapse renders Gridster items at one row with drag and resize disabled, leaves saved `WidgetLayout` untouched, shows compact stack cards at `WIDGET_STACK_COLLAPSED_HEIGHT`, and never reflows other widgets.
- Keep type-level preferences independent of catalog deletion cascade cleanup so retired-type entries stay harmless; see [state-persistence.md](../../apps/showcase/docs/state-persistence.md).

### Workspace widget maximize

- Give expanded Gridster frames a host-owned maximize/restore control beside the collapse toggle, for every role and locked widgets because it is a personal view action like collapse.
- Own maximize as transient state in `WorkspaceGridCanvas`, keeping the mounted instance and never changing or saving `WidgetLayout`: a fixed-position slot with top/left item positioning fills the visible canvas, other items are hidden with `visibility: hidden`, `inert`, and `aria-hidden`, and Gridster drag, resize, and layout events are disabled.
- Hide maximize while collapsed, in the compact stack, or on headerless placements; keep edit and remove while maximized, hide the size readout, collapse toggle, and drag handle, render a floating restore action when the header is hidden, keep scroll-mode maximize bounded to the visible canvas, and recalculate layout on restore; see [widget-view-state.md](../../apps/showcase/docs/widget-view-state.md).

### Mobile and touch support

- Add `DsMediaQueryService` in `@design-system/ui` as a cached signal-based `matchMedia` wrapper and use it to switch the workbench into compact mode up to `lg` (900px).
- Apply shared touch sizing under `pointer: coarse`, keep hover styling behind `hover-capable`, and keep dialogs, bottom sheets, menus, pickers, snackbars, and tooltips touch-sized, viewport-capped, and safe-area and `dvh` aware, with dialogs as bottom sheets below `sm` and dialog resize and maximize controls hidden on phones; see [mobile-instructions.md](../../.github/instructions/mobile-instructions.md).
- Scroll the active tab into view, compact tab-bar padding below `sm`, wrap toolbars and allow horizontal stepper scrolling below `md`, reflow paginator controls below `sm`, and add pointer-based tree drag for touch and pen.
- Replace the stacked sidebar in compact mode with a compact workspace bar and `ds-sidenav-container` overlay drawer, render widgets as a full-width stack ordered by layout `y` then `x` with card heights from saved row counts and admin move up and down reordering through `findAvailableLayout`, dock the widget menu, present dialogs as bottom sheets, and add safe-area padding, `100dvh`, and the `viewport-fit=cover` and `interactive-widget=resizes-content` viewport meta to shell and auth pages.
- Render host-owned widget dialogs through `WidgetDialogHost` in the shell, close them on active tab or workspace changes, and keep them bottom sheets on mobile; see [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md).

## Alternatives considered

- **Render only the active tab or workspace** - rejected because hidden widgets must stay subscribed and keep local state.
- **Store full catalog-backed tab objects and reconcile them manually** - rejected because open tabs are a projection of ordered open app IDs and catalog cards.
- **Keep a shell notice model isolated per tab** - rejected because no surface rendered it.
- **Keep inactive panels offscreen or use retained messages or cross-window channels** - rejected because `hidden` and `inert` keep UI out of focus and accessibility trees while keeping subscriptions.
- **Add a tab `variant` or `kind`, or separate tablists per group** - rejected because page-type names are app-specific and multiple tablists complicate keyboard navigation.
- **Add separate route components per app or leave the URL unchanged** - rejected because the shell would unmount and tabs would not be shareable.
- **Use the widget `type` as the route slug or map seeded tabs by name** - rejected because app names are the source of endpoints and can overlap seeded IDs.
- **Store layout or metadata in `localStorage` or a global store** - rejected because persisted state belongs in the backend.
- **Keep Gridster fixed-height scrolling always or suppress its scrollbar** - rejected because widgets must fill the viewport and workspaces must fit without scrolling by default.
- **Use upward or downward compaction** - rejected because upward compaction fights intentional placement and downward compaction blocks upward placement.
- **Make scrolling the only layout or store the layout mode per user** - rejected because viewport-fit stays the default and the mode is shared workspace configuration.
- **Key collapse per placement, store it in workspace-widgets or preferences, or unmount collapsed bodies** - rejected because collapse is type-scoped, available to all roles, and must keep widget internals alive.
- **Reflow other widgets on collapse or keep drag enabled while collapsed** - rejected because it rewrites free placement gaps and complicates geometry.
- **Rescale Gridster columns on narrow viewports or enable Gridster mobile stacking** - rejected because saved layouts would need migration and controls would stay cramped.
- **Use native HTML5 drag and drop or a drag library for menu placement** - rejected because native drag has inconsistent touch behavior and drag images, while pointer events cover the menu, preview, and touch handle.
- **Insert compact stack drops at an exact card index** - rejected because it would shift saved layouts for surrounding cards.
- **Add a fourth touch density preset or force `maximum-scale=1`** - rejected because density presets are visual choices and disabling user zoom hurts accessibility.
- **Create a second Storybook target for `widget-frame`** - rejected because the shared Storybook already discovers widget libraries; see [ADR 0013](./0013-storybook-docs-and-widget-stories.md).
- **Maximize workspace widgets with a host dialog or a resized Gridster item** - rejected because dialogs create transient `dialog:<uuid>` instances that drop placement state, while resizing items risks moving neighbors and saving temporary layouts.

## Consequences

- Users open apps from cards and URLs, keep tabs and workspaces alive, drag and resize with Gridster and drag widgets from the menu, choose per-workspace fit or scroll layouts, and collapse widgets by type across placements.
- More remotes stay loaded and hidden grids recalculate on activation, while only the active tab and workspace are interactive or exposed to assistive technology.
- Fit mode stretches rows with the viewport height, removes trailing rows below the lowest widget, and displays saved gaps between widgets without compaction; scroll mode can place widgets below the viewport; layout mode changes affect every user of a workspace; and compact mode uses a stacked feed while desktop layout data stays unchanged.
- Gridster widgets maximize in place without remounting or changing saved layouts, while dialog windows keep their existing maximize behavior.

## References

- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [ADR 0012](./0012-widget-dialogs.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [workspace-sidebar.md](../../apps/showcase/docs/workspace-sidebar.md)
- [state-debugging.md](../../apps/showcase/docs/state-debugging.md)
- [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md)
- [mobile-instructions.md](../../.github/instructions/mobile-instructions.md)
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/core/state/widget-collapse.store.ts`
- `tests/shell/workbench-layout.spec.ts`
- `tests/shell/mobile.spec.ts`
