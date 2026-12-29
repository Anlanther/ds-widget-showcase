export const ACTIVE_GRID = '[data-test="wsgrid-root"]:not([hidden])';
export const GRID_MARGIN = 8;
export const GRID_FIXED_ROW_HEIGHT = 72;

export interface LayoutMetrics {
    readonly viewportWidth: number;
    readonly viewportHeight: number;
    readonly documentWidth: number;
    readonly documentHeight: number;
    readonly shellHeight: number;
    readonly gridWidth: number;
    readonly gridClientHeight: number;
    readonly gridScrollHeight: number;
    readonly gridOverflowY: string;
    readonly gridClass: string;
    readonly itemTop: number;
    readonly itemHeight: number;
    readonly itemWidth: number;
    readonly itemBottom: number;
    readonly gridBottom: number;
}

export interface WidgetPosition {
    readonly x: number;
    readonly y: number;
    readonly cols: number;
    readonly rows: number;
}

export interface PersistedWidgetPlacement {
    readonly type: string;
    readonly uuid: string;
    readonly layout: WidgetPosition;
}

export function layoutFitsViewport(metrics: LayoutMetrics) {
    return {
        horizontalDocumentFits: metrics.documentWidth <= metrics.viewportWidth,
        verticalDocumentFits: metrics.documentHeight <= metrics.viewportHeight,
        shellFitsViewport:
            Math.abs(metrics.shellHeight - metrics.viewportHeight) < 1,
        gridFitsContainer:
            metrics.gridScrollHeight <= metrics.gridClientHeight + 1,
        gridClipsOverflow: metrics.gridOverflowY === "hidden",
    };
}

export const EXPECTED_FIT = {
    horizontalDocumentFits: true,
    verticalDocumentFits: true,
    shellFitsViewport: true,
    gridFitsContainer: true,
    gridClipsOverflow: true,
};
