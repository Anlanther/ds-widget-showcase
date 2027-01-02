import type { ColDef, OverlaySelectorFunc } from "ag-grid-community";
import {
    WkGridLoadingOverlay,
    WkGridNoMatchingRowsOverlay,
    WkGridNoRowsOverlay,
    WkGridTooltip,
} from "@widget-kit/grid";

export function gridDemoDefaultColDef<TData>(): ColDef<TData> {
    return {
        resizable: true,
        sortable: true,
        minWidth: 80,
        tooltipComponent: WkGridTooltip,
    };
}

export function createGridDemoOverlaySelector<TData>(): OverlaySelectorFunc<TData> {
    return (params) => {
        switch (params.overlayType) {
            case "loading":
                return { component: WkGridLoadingOverlay };
            case "noRows":
                return { component: WkGridNoRowsOverlay };
            case "noMatchingRows":
                return { component: WkGridNoMatchingRowsOverlay };
            default:
                return undefined;
        }
    };
}

export const GRID_DEMO_SIMULATE_FAILURE_LABEL = "Simulate query failure";
