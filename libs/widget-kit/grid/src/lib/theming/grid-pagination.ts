import type {
    LocaleText,
    PaginationNumberFormatterParams,
    PaginationPanel,
} from "ag-grid-community";

export const DS_GRID_PAGINATION_PAGE_SIZES: readonly number[] = [5, 10, 25, 50];

/**
 * Pagination panel configuration aligned with ds-paginator: row range, page
 * size selector, and numbered pages with navigation controls. The pageSummary
 * panel is omitted because pageNumbers already renders navigation controls.
 */
export const DS_GRID_PAGINATION_PANELS: readonly PaginationPanel[] = [
    "rowSummary",
    "pageSize",
    "pageNumbers",
];

export function formatGridPaginationNumber(
    params: PaginationNumberFormatterParams,
): string {
    return params.value.toLocaleString();
}

/**
 * Locale labels that keep AG Grid's pagination panel aligned with ds-paginator.
 */
export const dsGridLocaleText: LocaleText = {
    to: "-",
    pageSizeSelectorLabel: "Items per page",
    ariaPageSizeSelectorLabel: "Items per page",
};

export const dsGridPaginationConfig = {
    paginationPanels: DS_GRID_PAGINATION_PANELS,
    paginationPageSizeSelector: [...DS_GRID_PAGINATION_PAGE_SIZES],
    paginationNumberFormatter: formatGridPaginationNumber,
    localeText: dsGridLocaleText,
} as const;
