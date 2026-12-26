# ADR 0036: Type-Scoped Widget Collapse and Frame Storybook

## Status

Accepted

## Date

2026-12-26

## Scope

- `widget`
- `showcase`
- `workbench`
- `widget-frame`
- `shared-state`
- `local-backend`

## Context

Users need to vertically collapse widgets so a workspace can show a compact list of widget headers while keeping the frames mounted.
The widget frame is rendered inside each Module Federation remote, while placement, layout, and per-user state belong to the showcase host.
The collapse control therefore has to live in the shared `app-widget-frame` shell while the host owns collapse state, layout effects, persistence, and removal cleanup.

Collapse is a personal view preference rather than a layout mutation or admin action.
It must work for viewers and read-only widgets, survive reloads and tab switches, keep widget internals alive, and avoid overwriting the saved expanded geometry.
The product decision is to remember collapse across different widgets of the same type, so collapsing one placement applies to every placement of that type.

The shared design-system Storybook already discovers `widget-kit` stories.
`libs/widget-frame` is adjacent shell chrome rather than a design-system package, so its stories need a discovery path without creating a second Storybook pipeline.

## Decision

### Type-scoped collapse ownership

- Store collapsed state per user keyed by stable widget type ID in a root `WidgetCollapseStore`; every placement of the same type shares the collapsed state across apps and workspaces.
- Expose `collapsible` and `collapsed` through `WidgetHostInputs` and add a `toggle-collapse` `WidgetAction` so the frame emits an intent instead of mutating host state.
- Handle `toggle-collapse` in `WorkspaceGrid` and derive `collapsed` on `WorkspaceWidgetView` from the collapse store.
- Allow collapse for every role and for locked widgets, while `manageWidgets` continues to gate layout mutation.
- Keep the type-scoped preference after a widget or workspace is removed, so future placements of that type inherit it; treat entries for retired widget types as harmless.

### Frame and layout behavior

- Add `collapsible` and `collapsed` inputs and a `toggleCollapse` output to `WidgetFrame`.
- Show a header collapse toggle with `aria-expanded` and `aria-controls` whenever `collapsible` is true.
- While collapsed, hide the toolbar, widget-level header slot, body, and footer, and keep the body mounted so charts, grids, chat state, and subscriptions survive collapse and expand.
- Keep the collapsed header within a single 72 pixel grid row by hiding the toolbar and placing the toggle in the header action slot.
- Render collapsed Gridster items at one row with per-item row bounds, disable drag and resize, ignore layout events for collapsed items, and leave the saved `WidgetLayout` untouched so expanding restores the expanded geometry.
- Render collapsed compact stack cards at `WIDGET_STACK_COLLAPSED_HEIGHT` and keep full width and reorder controls.
- Do not reflow other widgets when one collapses; free placement with `CompactType.None` keeps gaps predictable.

### Persistence

- Persist collapse preferences through a new ungated per-user resource at `/api/me/widget-collapse` instead of `/api/me/workspace-widgets`, because collapse is available to users without `manageWidgets` and is not placement data.
- Validate and normalize the widget type map in the local backend, default it to an empty object, hydrate it during session initialization, and reset it on logout.
- Do not add collapse entries to catalog deletion cascade cleanup, because type-level preferences are not scoped to an app or workspace.

### Storybook coverage

- Add `widget-frame` story discovery to the shared design-system Storybook globs and TypeScript include list instead of creating a second Storybook target.
- Add colocated `widget-frame.stories.ts` stories covering expanded, collapsed, interactive toggle, non-collapsible, manageable, loading, error, slots, long content, long titles, and a mobile viewport preset so the existing static Storybook smoke test visits them.

## Alternatives considered

- **Key collapse state per placement** - rejected because the product decision is to remember collapse across widgets of the same type.
- **Store collapse inside `/api/me/workspace-widgets`** - rejected because that resource is gated by `manageWidgets` and represents placement and size, so viewers could not persist collapse and layout writes would couple to view preference.
- **Store collapse in `/api/me/preferences`** - rejected because design-system preferences are written by a single owner and mixing workbench chrome state risks cross-service clobbering.
- **Unmount collapsed widget bodies** - rejected because remounting would reload federation remotes and lose chart, grid, chat, and interop state.
- **Clip collapsed widgets only from the host** - rejected because the frame header lives inside the remote, so the host cannot add the toggle or project correct accessibility state without a contract change.
- **Use two collapsed rows to fit the full header** - rejected in favor of a single row with a compact collapsed header that hides the toolbar.
- **Reflow other widgets on collapse** - rejected because it rewrites nearby placements and loses intentional free-placement gaps.
- **Keep drag enabled while collapsed** - rejected because moving a one-row item complicates geometry and the saved layout; expanding before moving keeps behavior predictable.
- **Add a dedicated widget-frame Storybook project** - rejected because the shared design-system Storybook already discovers widget libraries and drives deployment smoke tests, so extending its globs avoids duplicate configuration.

## Consequences

### Positive

- Any role can collapse widgets to a compact header-only view without changing saved layout or shared composition data.
- Collapse preferences are consistent across placements of the same widget type and survive reloads.
- Widget internals stay mounted and interactive state survives collapse and expand.
- The shared frame has interactive Storybook coverage and benefits from the existing static Storybook smoke suite.

### Negative

- Collapsing one placement collapses every placement of that type, which is intentional but changes widgets in other workspaces or apps.
- Removing a widget or workspace leaves its type-level collapse preference until the user expands it or the type is retired.
- Collapsed frames hide toolbar actions such as edit and remove until the user expands them.

### Neutral

- Gridster per-item `minItemRows` and `maxItemRows` provide the one-row collapsed sizing while global minimum row sizing remains for normal resize.
- Collapsed Gridster layout events are ignored so programmatic row changes do not overwrite expanded geometry.
- Widget generator templates include the collapse bindings and toggle action so newly generated widgets match existing remotes.

## References

- [widget-frame.md](../../libs/widget-frame/docs/widget-frame.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [design-system-development.md](../design-system-development.md)
- [ADR 0010: State Management, Persistence and Debugging](./0010-state-management-persistence-and-debugging.md)
- [ADR 0016: Single Widget Host Input Object](./0016-single-widget-host-input-object.md)
- [ADR 0034: Free Workbench Placement and Optional Scrolling Layouts](./0034-free-workbench-placement-and-optional-scrolling-layouts.md)
- `libs/widget-frame/src/lib/widget-frame/widget-frame.ts`
- `libs/widget-frame/src/lib/widget-frame/widget-frame.stories.ts`
- `apps/showcase/src/app/core/state/widget-collapse.store.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/gridster-entries.ts`
- `tools/local-backend/user-routes.mjs`
