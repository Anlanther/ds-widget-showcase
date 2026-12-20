import type { ColDef, ValueFormatterParams } from "ag-grid-community";
import type { DsBadgeVariant } from "@design-system/ui";

export type GridColumnKind =
    | "text"
    | "number"
    | "currency"
    | "percent"
    | "date"
    | "datetime"
    | "boolean"
    | "status"
    | "actions";

export interface GridColumnOption<TValue = unknown> {
    readonly value: TValue;
    readonly label: string;
    readonly description?: string;
    readonly tone?: DsBadgeVariant;
}

export type GridValidatorKind =
    | "required"
    | "min"
    | "max"
    | "minLength"
    | "maxLength"
    | "pattern"
    | "oneOf";

export interface GridValidatorSpec {
    readonly kind: GridValidatorKind;
    readonly value?: number | string | readonly (string | number)[];
    readonly message?: string;
}

export interface GridEditorSpec<TValue = unknown> {
    readonly kind: "text" | "number" | "date" | "select" | "checkbox";
    readonly options?: readonly GridColumnOption<TValue>[];
    readonly validators?: readonly GridValidatorSpec[];
    readonly allowBlank?: boolean;
}

export interface GridCellActionSpec {
    readonly id: string;
    readonly label: string;
    readonly icon?: string;
}

export interface GridColumnSpec<TData = unknown> {
    readonly id: string;
    readonly field?: string;
    readonly header: string;
    readonly kinds?: GridColumnKind | readonly GridColumnKind[];
    readonly currency?: string;
    readonly editable?:
        | boolean
        | ((params: {
              readonly data?: TData;
              readonly value?: unknown;
          }) => boolean);
    readonly bulkEditable?: boolean;
    readonly editor?: GridEditorSpec;
    readonly options?: readonly GridColumnOption[];
    readonly action?: GridCellActionSpec;
    readonly tooltip?:
        | true
        | string
        | ((params: {
              readonly data?: TData;
              readonly value?: unknown;
          }) => string | undefined);
    readonly width?: number;
    readonly minWidth?: number;
    readonly flex?: number;
    readonly align?: "start" | "center" | "end";
    readonly filter?:
        | boolean
        | "agTextColumnFilter"
        | "agNumberColumnFilter"
        | "agDateColumnFilter";
    readonly sortable?: boolean;
    readonly hide?: boolean;
    readonly pinned?: "left" | "right" | null;
    readonly valueFormatter?: (params: ValueFormatterParams<TData>) => string;
    readonly cellRenderer?: ColDef<TData>["cellRenderer"];
    readonly cellRendererParams?: Record<string, unknown>;
    readonly colDef?: Partial<ColDef<TData>>;
}

export interface GridColumnRuleContext {
    readonly gridId?: string;
}

export interface GridColumnRule<TData = unknown> {
    readonly id: string;
    readonly matches: (spec: GridColumnSpec<TData>) => boolean;
    readonly apply: (
        colDef: ColDef<TData>,
        spec: GridColumnSpec<TData>,
        context: GridColumnRuleContext,
    ) => ColDef<TData>;
}

export interface ResolveGridColumnsOptions<TData = unknown> {
    readonly gridId?: string;
    readonly rulePacks?: readonly (readonly GridColumnRule<TData>[])[];
    readonly columnRules?: readonly GridColumnRule<TData>[];
}
