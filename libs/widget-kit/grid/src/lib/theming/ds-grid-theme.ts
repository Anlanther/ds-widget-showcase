import { createPart, themeQuartz } from "ag-grid-community";
import type { GridApi } from "ag-grid-community";

/**
 * Pagination panel chrome aligned with ds-paginator. AG Grid theme parts scope
 * these rules to grids using this theme.
 */
const dsGridPaginationPart = createPart({
    feature: "dsGridPagination",
    css: `
        .ag-paging-panel {
            box-sizing: border-box;
            height: var(--ag-pagination-panel-height);
            background: transparent;
            color: var(--ag-subtle-text-color);
            padding: var(--ds-space-1) 0;
            border-top: 0;
        }
        .ag-paging-panel-content {
            justify-content: flex-start;
            gap: var(--ds-space-3);
            padding: 0;
            min-width: 100%;
        }
        .ag-paging-row-summary-panel {
            margin-inline-end: auto;
            font-variant-numeric: tabular-nums;
            font-size: var(--ds-font-size-sm);
        }
        .ag-paging-row-summary-panel-number {
            font-weight: var(--ds-font-weight-regular);
        }
        .ag-paging-page-size {
            display: inline-flex;
            align-items: center;
            gap: var(--ds-space-2);
            color: var(--ag-subtle-text-color);
        }
        .ag-paging-page-size .ag-label {
            margin: 0;
            color: var(--ag-subtle-text-color);
            font-size: var(--ds-font-size-sm);
            white-space: nowrap;
        }
        .ag-paging-page-size .ag-select {
            min-height: 0;
            height: calc(var(--ds-control-height) - var(--ds-space-1) * 2);
        }
        .ag-paging-page-size .ag-picker-field-wrapper {
            box-sizing: border-box;
            min-width: calc(var(--ds-control-height) * 2);
            min-height: 0;
            height: calc(var(--ds-control-height) - var(--ds-space-1) * 2);
            padding: 0 var(--ds-space-2);
            border: 1px solid var(--ds-color-border-strong);
            border-radius: var(--ds-radius-sm);
            background: var(--ds-color-surface);
            color: var(--ds-color-text);
            font-family: inherit;
            font-size: inherit;
        }
        .ag-paging-page-numbers-panel {
            display: inline-flex;
            align-items: center;
            gap: var(--ds-space-1);
        }
        .ag-paging-page-numbers {
            display: inline-flex;
            align-items: center;
            gap: var(--ds-space-1);
        }
        .ag-paging-button {
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: var(--ds-control-height);
            min-width: var(--ds-control-height);
            height: var(--ds-control-height);
            padding: 0;
            border: 1px solid transparent;
            border-radius: var(--ds-radius-full);
            background: transparent;
            color: var(--ag-subtle-text-color);
            font-family: inherit;
            font-size: var(--ds-font-size-sm);
            cursor: pointer;
        }
        .ag-paging-page-number {
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: calc(var(--ds-control-height) - var(--ds-space-1) * 2);
            height: calc(var(--ds-control-height) - var(--ds-space-1) * 2);
            padding: 0 var(--ds-space-2);
            border: 1px solid transparent;
            border-radius: var(--ds-radius-md);
            background: transparent;
            color: var(--ag-subtle-text-color);
            font-family: inherit;
            font-size: var(--ds-font-size-sm);
            font-variant-numeric: tabular-nums;
            cursor: pointer;
        }
        .ag-paging-button:hover:not(.ag-disabled),
        .ag-paging-page-number:hover:not(.ag-disabled) {
            background: var(--ds-color-surface-sunken);
            color: var(--ds-color-text);
        }
        .ag-paging-button.ag-disabled,
        .ag-paging-page-number.ag-disabled {
            opacity: 0.55;
            cursor: not-allowed;
        }
        .ag-paging-page-number-current {
            border-color: var(--ds-color-primary-border);
            background: var(--ds-color-primary-subtle);
            color: var(--ds-color-primary);
            font-weight: var(--ds-font-weight-semibold);
            cursor: default;
        }
        .ag-paging-button:focus-visible,
        .ag-paging-page-number:focus-visible {
            outline: 2px solid var(--ds-color-focus-ring);
            outline-offset: 2px;
        }
        @media (pointer: coarse) {
            .ag-paging-panel {
                height: auto;
                min-height: var(--ag-pagination-panel-height);
            }
            .ag-paging-button,
            .ag-paging-page-number {
                min-width: var(--ds-touch-target-min);
                min-height: var(--ds-touch-target-min);
            }
            .ag-paging-page-size .ag-picker-field-wrapper {
                min-height: var(--ds-touch-target-min);
                height: var(--ds-touch-target-min);
            }
        }
    `,
});

/**
 * Class names for highlighting columns that are currently available to edit.
 * Grids apply these through `cellClassRules` and `headerClass`.
 */
export const DS_GRID_EDITABLE_CELL_CLASS = "ds-grid-editable-cell";
export const DS_GRID_EDITABLE_HEADER_CLASS = "ds-grid-editable-header";

const dsGridEnterprisePart = createPart({
    feature: "dsGridEnterprise",
    css: `
        .ag-status-bar {
            border-top: 1px solid var(--ds-color-border);
            color: var(--ds-color-text-muted);
            font-size: var(--ds-font-size-sm);
        }
        .ag-status-name-value-value {
            color: var(--ds-color-text);
            font-variant-numeric: tabular-nums;
        }
        .ag-side-bar {
            border-left: 1px solid var(--ds-color-border);
            background: var(--ds-color-surface);
        }
        .ag-tool-panel-wrapper {
            background: var(--ds-color-surface);
            color: var(--ds-color-text);
            border-bottom: 1px solid var(--ds-color-border);
        }
        .ag-column-select-header,
        .ag-filter-toolpanel-header {
            color: var(--ds-color-text);
            font-weight: var(--ds-font-weight-semibold);
        }
        .ag-row-number-cell {
            background: var(--ds-color-surface-sunken);
            color: var(--ds-color-text-muted);
            border-right: 1px solid var(--ds-color-border);
        }
        .ag-rich-select-list {
            background: var(--ds-color-surface);
            border: 1px solid var(--ds-color-border);
            border-radius: var(--ds-radius-md);
            box-shadow: var(--ds-shadow-md);
        }
        .ag-rich-select-row:hover {
            background: var(--ds-color-surface-sunken);
        }
    `,
});

const dsGridEditableCellsPart = createPart({
    feature: "dsGridEditableCells",
    css: `
        .ag-header-cell.${DS_GRID_EDITABLE_HEADER_CLASS} {
            background: var(--ds-color-primary-subtle);
            color: var(--ds-color-primary);
            box-shadow: inset 0 -2px 0 var(--ds-color-primary-border);
        }
        .ag-row .ag-cell.${DS_GRID_EDITABLE_CELL_CLASS} {
            background: var(--ds-color-primary-subtle);
            box-shadow: inset 0 0 0 1px var(--ds-color-primary-border);
        }
        .ag-row .ag-cell.${DS_GRID_EDITABLE_CELL_CLASS}:hover {
            background: var(--ds-color-primary-border);
        }
    `,
});

/**
 * Design-system aligned AG Grid theme.
 * Values reference design-system CSS custom properties so token library,
 * light/dark, and density changes apply without rebuilding the theme.
 */
export const dsGridTheme = themeQuartz
    .withPart(dsGridPaginationPart)
    .withPart(dsGridEditableCellsPart)
    .withPart(dsGridEnterprisePart)
    .withParams({
        accentColor: "var(--ds-color-primary)",
        backgroundColor: "var(--ds-color-surface)",
        foregroundColor: "var(--ds-color-text)",
        textColor: "var(--ds-color-text)",
        subtleTextColor: "var(--ds-color-text-muted)",
        chromeBackgroundColor: "var(--ds-color-surface-raised)",
        headerBackgroundColor: "var(--ds-color-surface-raised)",
        headerTextColor: "var(--ds-color-text)",
        headerFontFamily: "var(--ds-font-family)",
        headerFontSize: "var(--ds-font-size-sm)",
        headerFontWeight: "var(--ds-font-weight-semibold)",
        headerHeight: "var(--ds-control-height)",
        rowHeight: "calc(var(--ds-control-height) + var(--ds-space-1) * 2)",
        fontFamily: "var(--ds-font-family)",
        fontSize: "var(--ds-font-size-sm)",
        fontWeight: "var(--ds-font-weight-regular)",
        dataFontSize: "var(--ds-font-size-sm)",
        cellFontFamily: "var(--ds-font-family)",
        cellFontSize: "var(--ds-font-size-sm)",
        cellTextColor: "var(--ds-color-text)",
        borderColor: "var(--ds-color-border)",
        borderWidth: "1px",
        borderRadius: "var(--ds-radius-md)",
        wrapperBackgroundColor: "var(--ds-color-surface)",
        wrapperBorder: "1px solid var(--ds-color-border)",
        wrapperBorderRadius: "var(--ds-radius-md)",
        headerRowBorder: "1px solid var(--ds-color-border)",
        rowBorder: "1px solid var(--ds-color-border)",
        columnBorder: "1px solid var(--ds-color-border)",
        pinnedColumnBorder: "1px solid var(--ds-color-border-strong)",
        selectedRowBackgroundColor: "var(--ds-color-primary-subtle)",
        oddRowBackgroundColor: "var(--ds-color-surface-sunken)",
        rowHoverColor: "var(--ds-color-surface-sunken)",
        invalidColor: "var(--ds-color-danger)",
        focusShadow: "var(--ds-shadow-focus)",
        tooltipBackgroundColor: "var(--ds-color-surface-raised)",
        tooltipTextColor: "var(--ds-color-text)",
        tooltipBorder: "1px solid var(--ds-color-border)",
        menuBackgroundColor: "var(--ds-color-surface)",
        menuTextColor: "var(--ds-color-text)",
        menuBorder: "1px solid var(--ds-color-border)",
        menuShadow: "var(--ds-shadow-md)",
        popupShadow: "var(--ds-shadow-md)",
        panelBackgroundColor: "var(--ds-color-surface)",
        paginationPanelHeight:
            "calc(var(--ds-control-height) + var(--ds-space-1) * 2)",
        spacing: "var(--ds-space-2)",
        cellHorizontalPadding: "var(--ds-space-3)",
        listItemHeight: "var(--ds-control-height)",
        iconColor: "var(--ds-color-text-muted)",
        iconSize: "var(--ds-icon-size-sm)",
        buttonBackgroundColor: "transparent",
        buttonTextColor: "var(--ds-color-text-muted)",
        buttonBorder: "1px solid transparent",
        buttonBorderRadius: "var(--ds-radius-md)",
        buttonFontWeight: "var(--ds-font-weight-medium)",
        buttonHorizontalPadding: "var(--ds-space-2)",
        buttonVerticalPadding: "var(--ds-space-1)",
        buttonHoverBackgroundColor: "var(--ds-color-surface-sunken)",
        buttonHoverTextColor: "var(--ds-color-text)",
        buttonHoverBorder: "1px solid transparent",
    });

export type DsGridThemeParams = Parameters<typeof dsGridTheme.withParams>[0];

export function createDsGridTheme(
    params: DsGridThemeParams = {},
): ReturnType<typeof dsGridTheme.withParams> {
    return dsGridTheme.withParams(params);
}

/**
 * AG Grid needs a row-height refresh when the design-system density attribute
 * changes, because row virtualisation reads the computed height.
 */
export function refreshGridForDensity(api: GridApi): void {
    api.onRowHeightChanged();
    api.redrawRows();
}
