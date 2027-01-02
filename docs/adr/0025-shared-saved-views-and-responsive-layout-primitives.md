# ADR 0025: Shared Saved Views and Responsive Layout Primitives

## Status

Accepted

## Date

2027-01-02

## Scope

- `widget`
- `design-system`
- `documentation`

## Context

`core-filter` carried widget-local snapshot controls and validation helpers that future grid and chart saved views would otherwise duplicate, as anticipated by [ADR 0022](./0022-saved-filter-snapshots-per-widget-placement.md).
Its horizontal layout also needed per-filter min/max sizing, container-driven wrapping, and a semantic heading level on compact tiles.
`ds-grid-list` supports uniform auto-fill tracks with one shared minimum width and cannot give each item its own min/max bounds.
`DsMediaQueryService` and the Sass breakpoint mixins respond to the viewport, while widget frames and cards need responsive behavior based on their own container width.
`ds-card` always rendered its heading as `h2`, which is unsuitable when cards render inside a widget frame that already uses an `h2` title.

## Decision

- Create `@widget-kit/saved-views` in `libs/widget-kit/saved-views` with the shared `WkSavedViews` component, saved-view models, copy and limit defaults, test ID prefixing, and pure name/creation validation helpers.
- Keep persisted saved-view slices, snapshot payloads, active/dirty state, feature gating, and product copy in each consuming widget; `core-filter` passes its snapshot copy, name length, default name prefix, and `cfilter-snapshot` test ID prefix to `WkSavedViews` and delegates its snapshot validation helpers to the shared helpers.
- Register `@widget-kit/saved-views` in `tsconfig.base.json`, `createSharedConfig()`, package docs, and the project `sharedPackages` registry with consumer validation commands.
- Add `DsAutoGrid` and `DsAutoGridItem` to `@design-system/layout`: a wrapping flex row that is a named `ds-auto-grid` inline-size container, and items with `minWidth`, optional `maxWidth`, `grow`, and `stack` inputs that stack full width below the shared `sm` container width.
- Replace the core-filter horizontal layout's local flex/container-query sizing with `ds-auto-grid` and `ds-auto-grid-item`; keep the per-filter sizing configuration in `CORE_FILTER_HORIZONTAL_SIZING`.
- Add `container-query-down($container, $name)` and `container-query-up($container, $name)` mixins to `@design-system/styles` using the shared breakpoint map.
- Add `headingLevel` to `ds-card`, forwarded to `ds-header`, defaulting to `2` to preserve existing heading output.
- Update the design-system, widget-kit, and widget documentation indexes, stories, and component docs for the new package and primitives.

## Alternatives considered

- **Keep snapshot controls in `core-filter` until a second widget implements saved views** - rejected because the snapshot UI and validation are already generic and the follow-up explicitly requested promotion; the package keeps persistence and copy in consumers so reuse stays low-friction.
- **Extend `ds-grid-list` with per-item min/max widths** - rejected because CSS grid auto-fill tracks share column widths and cannot give each item a different minimum and maximum; a wrapping container with per-item flex sizing matches the required behavior.
- **Use viewport media queries for horizontal filter wrapping** - rejected because widget frames resize independently of the viewport; container queries and the shared mixin use the same breakpoint values while responding to the actual container width.
- **Add a new container-query component or service** - rejected because CSS container queries and a small Sass mixin cover styling needs without runtime JavaScript.
- **Change `ds-card` headings to `h3` globally** - rejected because existing card usages expect the current default; an input exposes the correct level where needed.

## Consequences

- Future grid and chart saved-view features can reuse `WkSavedViews` and its helpers with their own persisted slices, view models, copy, and feature gating.
- `core-filter` no longer owns snapshot dialog markup or validation duplication; its snapshot component folder is removed.
- `ds-auto-grid` standardizes wrapping rows with per-item min/max sizing and container-driven stacking for widgets and pages.
- `ds-card` keeps its default `h2` output and allows nesting at the correct heading level.
- Consumers of `@widget-kit/saved-views` must keep the shared package registered in `sharedPackages` and add consumer validation commands as supported consumers expand.

## References

- [ADR 0004](./0004-shared-widget-libraries-and-toolkits.md)
- [ADR 0022](./0022-saved-filter-snapshots-per-widget-placement.md)
- [ADR 0024](./0024-widget-frame-header-slot.md)
- [saved-views.md](../../libs/widget-kit/saved-views/docs/saved-views.md)
- [design-system-styles.md](../../libs/design-system/styles/docs/design-system-styles.md)
- [design-system-components-layout.md](../../libs/design-system/layout/docs/design-system-components-layout.md)
- [design-system-components-containers.md](../../libs/design-system/ui/docs/design-system-components-containers.md)
- `libs/widget-kit/saved-views`
- `libs/design-system/layout/src/lib/auto-grid/`
- `apps/widgets/core/data-discovery/core-filter`
