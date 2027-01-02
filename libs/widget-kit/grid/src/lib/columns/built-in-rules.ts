import type { ColDef, ValueFormatterParams } from "ag-grid-community";
import { DateService } from "@date-service/date-service";
import type { DateInput } from "@date-service/date-service";
import type {
    GridColumnKind,
    GridColumnRule,
    GridColumnSpec,
} from "./grid-column.model";
import { WkActionCellRenderer } from "../cells/action-cell";
import {
    WkBooleanCellRenderer,
    WkStatusCellRenderer,
} from "../cells/status-cell";

function kindsOf<TData>(
    spec: GridColumnSpec<TData>,
): readonly GridColumnKind[] {
    if (spec.kinds === undefined) {
        if (spec.action) {
            return ["actions"];
        }
        if (spec.editor?.kind === "number") {
            return ["number"];
        }
        return ["text"];
    }
    return Array.isArray(spec.kinds)
        ? spec.kinds
        : [spec.kinds as GridColumnKind];
}

function hasKind<TData>(
    spec: GridColumnSpec<TData>,
    kind: GridColumnKind,
): boolean {
    return kindsOf(spec).includes(kind);
}

const numberFormatter = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2,
});

function formatDate(value: unknown, includeTime: boolean): string {
    if (value === null || value === undefined || value === "") {
        return "";
    }
    const input = value as DateInput;
    if (!DateService.isValid(input)) {
        return String(value);
    }
    return includeTime
        ? DateService.toLocaleString(input, {
              year: "numeric",
              month: "numeric",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              second: "numeric",
          })
        : DateService.toLocaleDateString(input, {
              year: "numeric",
              month: "numeric",
              day: "numeric",
          });
}

function defaultFormatter<TData>(
    spec: GridColumnSpec<TData>,
): ColDef<TData>["valueFormatter"] {
    return (params: ValueFormatterParams<TData>) => {
        const value = params.value as unknown;
        if (value === null || value === undefined || value === "") {
            return "";
        }
        if (hasKind(spec, "currency")) {
            return new Intl.NumberFormat(undefined, {
                style: "currency",
                currency: spec.currency ?? "USD",
            }).format(Number(value));
        }
        if (hasKind(spec, "percent")) {
            return `${numberFormatter.format(Number(value))}%`;
        }
        if (hasKind(spec, "number")) {
            return numberFormatter.format(Number(value));
        }
        if (hasKind(spec, "datetime")) {
            return formatDate(value, true);
        }
        if (hasKind(spec, "date")) {
            return formatDate(value, false);
        }
        return String(value);
    };
}

/**
 * Default shared column rules. Widgets prepend these rules and may add their own
 * shared rule packs after them.
 */
export const BUILT_IN_GRID_COLUMN_RULES: readonly GridColumnRule[] = [
    {
        id: "ds-text",
        matches: (spec) => hasKind(spec, "text"),
        apply: (colDef) => ({
            ...colDef,
            filter: colDef.filter ?? "agTextColumnFilter",
            filterParams: {
                maxNumConditions: 1,
                ...((colDef.filterParams as object | undefined) ?? {}),
            },
        }),
    },
    {
        id: "ds-number",
        matches: (spec) =>
            hasKind(spec, "number") ||
            hasKind(spec, "currency") ||
            hasKind(spec, "percent"),
        apply: (colDef, spec) => ({
            ...colDef,
            filter: colDef.filter ?? "agNumberColumnFilter",
            filterParams: {
                maxNumConditions: 1,
                ...((colDef.filterParams as object | undefined) ?? {}),
            },
            cellStyle: {
                ...(typeof colDef.cellStyle === "object" && colDef.cellStyle !== null
                    ? colDef.cellStyle
                    : {}),
                textAlign: "end",
            },
            valueFormatter:
                colDef.valueFormatter ?? defaultFormatter(spec) ?? undefined,
        }),
    },
    {
        id: "ds-date",
        matches: (spec) =>
            hasKind(spec, "date") || hasKind(spec, "datetime"),
        apply: (colDef, spec) => ({
            ...colDef,
            filter: colDef.filter ?? "agTextColumnFilter",
            filterParams: {
                maxNumConditions: 1,
                ...((colDef.filterParams as object | undefined) ?? {}),
            },
            valueFormatter:
                colDef.valueFormatter ?? defaultFormatter(spec) ?? undefined,
        }),
    },
    {
        id: "ds-boolean",
        matches: (spec) => hasKind(spec, "boolean"),
        apply: (colDef) => ({
            ...colDef,
            cellRenderer: WkBooleanCellRenderer,
            filter: colDef.filter ?? "agTextColumnFilter",
            filterParams: {
                maxNumConditions: 1,
                ...((colDef.filterParams as object | undefined) ?? {}),
            },
            cellStyle: {
                ...(typeof colDef.cellStyle === "object" && colDef.cellStyle !== null
                    ? colDef.cellStyle
                    : {}),
                textAlign: "center",
            },
        }),
    },
    {
        id: "ds-status",
        matches: (spec) => hasKind(spec, "status"),
        apply: (colDef, spec) => ({
            ...colDef,
            cellRenderer: WkStatusCellRenderer,
            cellRendererParams: {
                ...((colDef.cellRendererParams as object | undefined) ?? {}),
                options: spec.options ?? spec.editor?.options ?? [],
            },
            filter: colDef.filter ?? "agTextColumnFilter",
            filterParams: {
                maxNumConditions: 1,
                ...((colDef.filterParams as object | undefined) ?? {}),
            },
        }),
    },
    {
        id: "ds-actions",
        matches: (spec) => hasKind(spec, "actions"),
        apply: (colDef, spec) => ({
            ...colDef,
            cellRenderer: WkActionCellRenderer,
            cellRendererParams: {
                ...((colDef.cellRendererParams as object | undefined) ?? {}),
                action: spec.action,
                actions:
                    spec.actions ?? (spec.action ? [spec.action] : []),
                suppressMouseEventHandling: () => true,
            },
            sortable: false,
            editable: false,
            filter: false,
            minWidth: spec.minWidth ?? 150,
        }),
    },
];
