# Layout Rules

Use this reference when designing or changing workspace layouts.

## Grid constants

- Columns: 12.
- Widget width: 2 to 12 columns.
- Widget height: 2 to 64 rows.
- Default widget size: 4 columns by 4 rows.
- Grid margin: 8 pixels.
- Fixed row height in scroll mode: 72 pixels.
- Collapsed widget height: 36 pixels.
- Compact stack minimum height: 320 pixels.
- Compact stack maximum height: 760 pixels.

## Layout modes

- `fit` is the default: rows stretch to viewport height, row count follows the highest widget edge, trailing empty rows collapse, and saved gaps remain.
- Use `fit` for one-screen dashboards.
- Use `scroll` for long workspaces: fixed 72 pixel rows, height-derived minimum rows and vertical scrolling.
- `layoutMode` is stored per workspace in the catalog and survives reloads.

## Initial placement is auto-packed

- App seeds store `widgetTypes`, not x/y/cols/rows.
- Missing widgets are ensured in `widgetTypes` order and placed top-left-first by `findAvailableLayout` using metadata defaults.
- `findNearestAvailableLayout` resolves drag and drop placements near a preferred position.
- Existing users keep their saved placements; seed order and default sizes affect new placements.
- Control initial layout through `defaultCols`, `defaultRows` and `widgetTypes` order.
- Raise a GAP if exact seeded coordinates are required.

## Reading order and mobile

- Below `lg` (900 pixels), workspaces render as a full-width stack ordered by `y` then `x`.
- Compact card heights derive from saved rows and clamp between 320 and 760 pixels.
- The persisted 12-column layout stays unchanged in compact mode.
- Place primary signals top-left, keep related widgets adjacent in `y`, and make each widget understandable at full width.
- Avoid layouts that only make sense side by side.

## Gaps and resizing

- `CompactType.None` with `pushItems: true` preserves intentional gaps and moves neighbours during drag and resize.
- Align band edges and avoid packing every row.
- Resize repositions a widget only when the requested size does not fit its current cell.
- Layout normalization clamps x and y into legal bounds.

## Frame and personal view behavior

- Collapse and maximize are per-user view actions that never rewrite saved layouts.
- Collapse is keyed per user by widget type.
- Maximize pins one widget to the visible canvas while keeping the same component instance and hiding others.
- A placement with `hideHeader` loses its drag handle and collapse toggle.
- Do not depend on collapse or maximize to make a crowded layout usable; use host dialogs for detail views.

## Access-filtered layouts

- Hidden widgets are removed from the view and other widgets keep their coordinates, leaving gaps.
- Locked widgets render placeholders and do not mount.
- readOnly widgets render inert content with management disabled.
- Check that each persona's visible subset still forms a coherent workspace.
- Never place a workflow's only context or action in a widget an entitled role cannot see.

## Layout bands and sizing heuristics

Use these patterns as starting points, not fixed rules:

- KPI strip: three 4-column cards or four 3-column cards across the top band.
- Primary plus support: 8 columns plus 4 columns, or 7 plus 5.
- Equal split: 6 plus 6.
- Full-width table: 12 columns across one or more bands.
- Align widgets within a band to the same height where possible so auto-pack and reading order stay predictable.

## Change impact

Record in the Change Plan:

- whether workspace `layoutMode` changes for all users
- whether default sizes affect only new placements
- whether existing saved layouts are preserved
- whether a `widgetTypes` reorder affects existing placements or only new ones
