import type { ColDef } from "ag-grid-community";
import type { Order } from "@core-demo-service/core-demo-service";
import {
    DS_GRID_EDITABLE_CELL_CLASS,
    DS_GRID_EDITABLE_HEADER_CLASS,
    resolveGridColumns,
    type GridColumnSpec,
} from "@widget-kit/grid";
import { GRID_DEMO_EDITABLE_GRID_ID } from "../constants/grid-demo.constants";

function isEditableColumn(spec: GridColumnSpec<Order>): boolean {
    return (
        spec.editable === true ||
        (spec.editable !== false && spec.editor !== undefined)
    );
}

export function resolveGridDemoEditableColumnDefs(
    specs: readonly GridColumnSpec<Order>[],
    isEditMode: () => boolean,
): ColDef<Order>[] {
    const gatedSpecs = specs.map((spec) => {
        if (!isEditableColumn(spec)) {
            return spec;
        }
        return {
            ...spec,
            editable: isEditMode,
            colDef: {
                ...spec.colDef,
                cellClassRules: {
                    ...spec.colDef?.cellClassRules,
                    [DS_GRID_EDITABLE_CELL_CLASS]: isEditMode,
                },
                headerClass: () =>
                    isEditMode() ? DS_GRID_EDITABLE_HEADER_CLASS : undefined,
            },
        };
    });
    return resolveGridColumns(gatedSpecs, {
        gridId: GRID_DEMO_EDITABLE_GRID_ID,
    });
}

export function isSymbolHeaderTicker(
    specs: readonly GridColumnSpec<Order>[],
): boolean {
    return (
        specs.find((spec) => spec.id === "instrumentSymbol")?.header ===
        "Ticker"
    );
}

export function toggleSymbolHeaderSpecs(
    specs: readonly GridColumnSpec<Order>[],
    ticker: boolean,
): readonly GridColumnSpec<Order>[] {
    return specs.map((spec) =>
        spec.id === "instrumentSymbol"
            ? { ...spec, header: ticker ? "Ticker" : "Symbol" }
            : spec,
    );
}
