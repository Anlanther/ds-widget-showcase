# Grid Theming and Pagination

Grids use the AG Grid Theming API with design-system CSS custom properties so token libraries, light and dark colour schemes, and density changes apply without rebuilding the grid theme.
The toolkit exports `dsGridTheme`, `createDsGridTheme()`, `refreshGridForDensity()`, pagination configuration, and locale labels.

## Design-system theme

`dsGridTheme` is `themeQuartz` extended with the toolkit pagination and editable-cell parts plus `withParams()` values that reference `--ds-*` custom properties.
Widgets opt into the editable-cell part by applying `DS_GRID_EDITABLE_CELL_CLASS` through `cellClassRules` and `DS_GRID_EDITABLE_HEADER_CLASS` through `headerClass` on columns that are editable in the current interaction mode.
Themed values cover:

- Accent, background, text, muted text, borders, and border radius.
- Header, cell, font family, font size, font weight, row height, and header height.
- Wrapper border, row borders, column borders, and pinned-column borders.
- Selected rows, odd rows, and row hover.
- Validation, focus, tooltip, menu, popup, and panel colours and shadows.
- Pagination panel height, spacing, cell horizontal padding, list item height, icons, and buttons.

The tooltip theme parameters style AG Grid's built-in tooltip component; `WkGridTooltip` styles its own surface with `--ds-*` tokens and the shared surface mixin.
Because the values are CSS variables, `DsDesignSystemService` token library changes and light or dark mode changes update grids immediately without providing a new theme object.
The same applies to remote widgets rendered inside the host document.

Use `createDsGridTheme(params)` when a widget needs a one-off override while preserving design-system defaults.

## Density changes

AG Grid reads row height and virtualisation metrics from the active theme values.
When the design-system density attribute changes, call `refreshGridForDensity(api)` for each grid API so row heights and rendered rows update.

```ts
effect(() => {
    const density = this.designSystem.density();
    void density;
    if (this.gridApi) {
        refreshGridForDensity(this.gridApi);
    }
});
```

`refreshGridForDensity()` calls `api.onRowHeightChanged()` and `api.redrawRows()`.

## Pagination panel aligned with ds-paginator

`ds-paginator` remains the shared paginator for non-grid content and is also used to drive server-paged grids externally.
AG Grid's themed pagination panel is used on grids that enable client-side pagination, and it shares token-driven visual rules with `ds-paginator`.

`DS_GRID_PAGINATION_PAGE_SIZES` is `[5, 10, 25, 50]`.
`DS_GRID_PAGINATION_PANELS` is `["rowSummary", "pageSize", "pageNumbers"]`.
The `pageSummary` panel is omitted because `pageNumbers` already renders first, previous, next, and last controls plus numbered pages; including both duplicates navigation controls.

`dsGridLocaleText` aligns labels and row-range text:

- `to` is `"-"`, producing `1 - 5 of 8` like `ds-paginator`.
- `pageSizeSelectorLabel` and `ariaPageSizeSelectorLabel` are `"Items per page"`.

Register `LocaleModule` on any grid that binds `localeText`; without it AG Grid ignores the labels and reports error #200.
Register `PaginationPageNumbersModule` when using the `pageNumbers` panel.

Bind the locale object with `[localeText]="gridLocaleText"` and the panel configuration with `[paginationPanels]`, `[paginationPageSizeSelector]`, and `[paginationNumberFormatter]`.
`DS_GRID_PAGINATION_PAGE_SIZES` must include the grid's `paginationPageSize`; AG Grid dev validation warns when the page size is missing from the selector.

The theme's `dsGridPaginationPart` uses AG Grid's `createPart({ feature, css })` to scope pagination styles to grids using `dsGridTheme`.
It matches `ds-paginator` with a 32px panel height, 4px vertical padding, range text on the left, and page size plus numbered pages on the right.
Page-size and page-number controls use the 16px control height, select border and radius, and button radii; navigation buttons use the 24px circular icon-button size, so the panel height and alignment match `ds-paginator`.
It also aligns hover, focus ring, disabled opacity, and the current-page primary subtle treatment with `ds-paginator`.
On coarse pointers, the pagination part lets the panel grow to `auto` height and expands pagination buttons and the page-size selector to `--ds-touch-target-min`.
The `dsGridEditableCellsPart` highlights editable headers and cells with `--ds-color-primary-subtle`, `--ds-color-primary`, and `--ds-color-primary-border`, including a stronger hover background.
Do not add `::ng-deep` or `!important` overrides in widget SCSS; extend the shared theme part or theme parameters instead.
The shared enterprise theme part styles the status bar, side bar, tool panels, row numbers, and rich-select list with `--ds-*` tokens.
For taller identity rows, call `createDsGridTheme({ rowHeight: "..." })` with token-relative values so density changes still work through `refreshGridForDensity()`.

`dsGridPaginationConfig` bundles the panels, page size list, number formatter, and locale text for convenience.

## Theme extension rules

- Keep token values in `dsGridTheme` or `createDsGridTheme()` overrides using `--ds-*` variables.
- Add reusable AG Grid styling to the theme part in `libs/widget-kit/grid/src/lib/theming/ds-grid-theme.ts` so every grid using the theme gets it.
- Keep widget SCSS to grid host sizing and layout. The grid host must receive a definite height; inside a flex container use `flex: 1 1 auto`, `align-self: stretch`, and `min-height: 0` rather than a percentage height over an auto-height parent.
- Verify theme changes across token libraries, light and dark schemes, `sm`, `md`, and `lg` density, and coarse-pointer mobile viewports when pagination or interactive controls are affected.
- Use `npm run lint:styles`, affected Nx builds and lint, and Playwright tests to verify grid styling and pagination behaviour.
