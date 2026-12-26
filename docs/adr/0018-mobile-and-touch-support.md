# ADR 0018: Mobile and Touch Support

## Status

Accepted

## Date

2026-12-22

## Scope

- `design-system`
- `showcase`
- `workbench`
- `widget`

## Context

Showcase may be opened on phones and tablets, but the design system and workbench were built for desktop pointers.
The mobile audit found that the default `md` density control height is 24px, `sm` is 16px, and `lg` is 32px, so icon buttons, menu items, paginator buttons, tab close buttons, picker day cells, and widget frame actions were far below the 44px mobile touch target guideline.
Text inputs rendered at 14px on `md` density, which triggers iOS Safari auto-zoom on focus.
Only five breakpoint mixins existed in the workspace, all in showcase SCSS, and no design-system component used responsive rules.
Dialogs used `100vh` math and never became sheets, menus were positioned inside the host without viewport clamping, and `ds-tree` relied on HTML5 drag events that do not work on iOS Safari.
In showcase, below the `lg` breakpoint the workspace sidebar stacked above the workspace grid and consumed most of the viewport height, while Gridster kept its 12-column layout with `mobileBreakpoint: 0` per [ADR 0013](./0013-viewport-fit-workbench-grid-layout.md).
At phone widths, a 2-column minimum widget was roughly 50px wide, so widgets and their controls were unusable.

## Decision

### Mobile tokens and breakpoint access

- Add `touchTargetMin: 44px` and `formFontSizeMin: 16px` to every density scale in `libs/design-system/tokens/density.json` so they are emitted as `--ds-touch-target-min` and `--ds-form-font-size-min` by the token generator.
- Export `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, and `dsBreakpointUpQuery` from `@design-system/tokens`, mirroring the Sass breakpoint map (`sm` 520px, `md` 720px, `lg` 900px).
- Add `DsMediaQueryService` in `@design-system/ui` as a cached, signal-based wrapper around `matchMedia` for responsive component logic.

### Shared Sass helpers

- Add `pointer-coarse` and `hover-capable` media mixins to `_breakpoints.scss`.
- Add `touch-target`, `touch-target-square`, `touch-hit-area`, and `form-text-size` mixins in `_interaction.scss`.
- Add `safe-area-offset`, `safe-area-padding-bottom`, and `safe-area-padding-top` mixins in `_viewport.scss`.
- Add `text-size-adjust: 100%` to the base reset.

### Component behavior

- Apply `touch-target` and `touch-target-square` sizing under `pointer: coarse` to buttons, icon buttons, drag handles, tabs, menus, form controls, pickers, paginator, list and nav items, chips, tree rows, stepper headers, and switch hit areas.
- Apply `form-text-size` to text-entry controls so inputs and native selects render at least `--ds-form-font-size-min` on coarse pointers and below `sm`.
- Gate hover styling behind `hover-capable` across interactive components.
- Make `ds-dialog` a full-width bottom sheet below `sm` with `100dvh`-based height, internal scrolling, safe-area footer padding, and reduced-motion support.
- Make `ds-bottom-sheet` use `dvh` and safe-area padding, and cap menu, select, autocomplete, and picker panels to the viewport with scrolling.
- Keep the existing overlay-service menu portal, clamp and scroll its panel, and cap its minimum width to the viewport.
- Make snackbar offsets safe-area aware, skip hover tooltips for touch pointers, and listen to `visualViewport` resize and scroll when repositioning anchored overlays.
- Scroll the active tab into view, compact tab-bar padding below `sm`, wrap toolbars below `md`, allow horizontal scrolling for steppers below `md`, and reflow paginator controls below `sm`.
- Add pointer-based drag start, move, and end handling for touch and pen in `DsTreeDragController` while keeping HTML5 drag and keyboard movement.

### Showcase compact workbench

- Treat viewports up to `lg` (900px) as the compact workbench mode using `DsMediaQueryService`.
- Replace the stacked workspace sidebar with a compact workspace bar and an overlay drawer built from `ds-sidenav-container` in `over` mode.
- Render widgets as a vertically scrolling, full-width stack inside the workspace grid area, ordered by layout `y` then `x`, with card heights derived from the saved row count.
- Keep the persisted 12-column desktop layout unchanged and keep Gridster for viewports above `lg`.
- Let workspace admins reorder stacked widgets with move up and down buttons that swap layouts through `findAvailableLayout`, avoiding overlap while preserving the rest of the desktop layout.
- Present the widget menu as a docked panel filling the workspace main area in compact mode instead of the floating draggable panel, and present dialogs as the responsive bottom sheet from the design system.
- Add safe-area padding to the shell, use `100dvh` and safe-area padding in auth pages, and keep the tab strip shrinkable at narrow widths.
- Add `viewport-fit=cover` and `interactive-widget=resizes-content` to the showcase viewport meta tag.

### Validation

- Add `tests/shell/mobile.spec.ts` covering phone portrait and landscape: overflow, touch-sized shell controls, compact stack and drawer navigation, docked widget menu, bottom-sheet dialogs, 16px form text, and viewport-contained user menus.
- Update `tests/shell/workbench-layout.spec.ts` so desktop viewport-fit assertions remain at desktop widths and compact stack assertions apply below `lg`.

### Relationship to earlier decisions

- This record supersedes the "Gridster mobile stacking disabled" and "no vertical scrollbar at narrow widths" consequences of [ADR 0013](./0013-viewport-fit-workbench-grid-layout.md) for compact viewports below `lg`.
- The desktop 12-column viewport-fit grid, container resize observation, and fixed-height shell decisions from ADR 0013 remain in force at `lg` and above.

## Alternatives considered

- **Rescale Gridster columns on narrow viewports** - rejected because persisted 12-column layouts would need migration or per-device layouts, and drag and resize targets would stay cramped.
- **Enable Gridster's mobile stacking mode** - rejected because it still assumes the 12-column grid model and does not provide the drawer navigation, full-width widget controls, or touch-sized actions showcase needs.
- **Add a fourth touch density preset** - rejected because it changes the public `DsSize` contract and user density preferences; automatic coarse-pointer sizing keeps the three density presets as visual size choices.
- **Rely on `lg` density for touch sizing** - rejected because 32px control height is still below the 44px touch target guideline.
- **Use only CSS media queries for compact mode** - rejected because the workbench must switch between Gridster and the stacked rendering tree, which needs a signal-based query in TypeScript.
- **Make `ds-menu` a bottom sheet on phones** - deferred because a viewport-clamped, scrollable anchored panel already works for the user menu and channel selector; a sheet can be added later without changing the API.
- **Force `maximum-scale=1` to stop iOS input zoom** - rejected because it disables user zoom; raising form text to 16px preserves accessibility.

## Consequences

### Positive

- Design system controls meet touch target and form text rules on coarse pointers without changing desktop density choices.
- Overlays, pickers, menus, and forms stay inside the viewport and avoid iOS zoom.
- Showcase workbench is usable on phones: workspace navigation is reachable through a drawer, widgets fill the width, the widget menu fills the workspace area, and dialogs present as bottom sheets.
- Desktop Gridster layout and persisted layout data remain unchanged.

### Negative

- Compact workbench reorders widgets through move buttons instead of drag and resize gestures; desktop layout stays the place for detailed grid positioning.
- Stacked cards derive a fixed height from saved rows, so very tall or short widgets may scroll internally on phones.
- Coarse-pointer sizing can increase header and tab heights on touch tablets and phones.

### Neutral

- The dialog and picker components now contain responsive media queries, so visual verification needs mobile viewports in addition to the existing density and theme matrix.
- Design system and showcase docs, the styles and token docs, and the workspace layout test must stay aligned with the new tokens, helpers, and breakpoint behavior.

## References

- [ADR 0002: Design System Packages, Tokens, and Styling](./0002-design-system-packages-tokens-and-styling.md)
- [ADR 0009: Showcase Shell and Workbench](./0009-showcase-shell-and-workbench.md)
- [ADR 0013: Viewport-Fit Workbench Grid Layout](./0013-viewport-fit-workbench-grid-layout.md)
- [Styling guide](../styling.md)
- [Design system styles](../../libs/design-system/styles/docs/design-system-styles.md)
- [Design system tokens](../../libs/design-system/tokens/docs/design-system-tokens.md)
- [Workspace widgets](../../apps/showcase/docs/workspace-widgets.md)
- `libs/design-system/tokens/density.json`
- `libs/design-system/styles/scss/_interaction.scss`
- `libs/design-system/ui/src/lib/core/media-query.service.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
- `tests/shell/mobile.spec.ts`
