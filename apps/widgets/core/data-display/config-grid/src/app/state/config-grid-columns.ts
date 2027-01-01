import type { ColDef } from "ag-grid-community";
import type {
    CoreDemoGridColumnDef,
    CoreDemoGridColumnEditor,
    CoreDemoGridColumnOption,
    CoreDemoGridRow,
} from "@core-demo-service/core-demo-service";
import type {
    GridColumnOption,
    GridColumnSpec,
    GridEditorSpec,
    GridValidatorSpec,
} from "@widget-kit/grid";
import { resolveGridColumns } from "@widget-kit/grid";
import { CONFIG_GRID_ID } from "../constants/config-grid.constants";

function toColumnOption(option: CoreDemoGridColumnOption): GridColumnOption {
    return {
        value: option.value,
        label: option.label,
        ...(option.tone ? { tone: option.tone } : {}),
    };
}

function toFilter(
    filter: CoreDemoGridColumnDef["filter"],
): GridColumnSpec<CoreDemoGridRow>["filter"] | undefined {
    switch (filter) {
        case "text":
            return "agTextColumnFilter";
        case "number":
            return "agNumberColumnFilter";
        case "date":
            return "agDateColumnFilter";
        case "none":
            return false;
        default:
            return undefined;
    }
}

function toEditor(
    editor: CoreDemoGridColumnEditor,
    options: readonly CoreDemoGridColumnOption[] | undefined,
): GridEditorSpec {
    const validators: GridValidatorSpec[] = [];
    if (editor.required) {
        validators.push({ kind: "required" });
    }
    if (editor.kind === "number") {
        if (editor.min !== undefined) {
            validators.push({ kind: "min", value: editor.min });
        }
        if (editor.max !== undefined) {
            validators.push({ kind: "max", value: editor.max });
        }
    }
    if (editor.kind === "select" && options && options.length > 0) {
        const allowed = options
            .map((option) => option.value)
            .filter(
                (value): value is string | number =>
                    typeof value === "string" || typeof value === "number",
            );
        if (allowed.length > 0) {
            validators.push({ kind: "oneOf", value: allowed });
        }
    }
    return {
        kind: editor.kind,
        ...(validators.length > 0 ? { validators } : {}),
    };
}

function toColumnSpec(
    column: CoreDemoGridColumnDef,
): GridColumnSpec<CoreDemoGridRow> {
    const filter = toFilter(column.filter);
    return {
        id: column.id,
        field: column.field ?? column.id,
        header: column.headerName,
        kinds: column.kind,
        ...(column.currency ? { currency: column.currency } : {}),
        ...(column.sortable !== undefined ? { sortable: column.sortable } : {}),
        ...(column.editable !== undefined ? { editable: column.editable } : {}),
        ...(column.pinned !== undefined ? { pinned: column.pinned } : {}),
        ...(column.width !== undefined ? { width: column.width } : {}),
        ...(column.minWidth !== undefined ? { minWidth: column.minWidth } : {}),
        ...(column.flex !== undefined ? { flex: column.flex } : {}),
        ...(column.hide !== undefined ? { hide: column.hide } : {}),
        ...(column.options
            ? { options: column.options.map(toColumnOption) }
            : {}),
        ...(column.editor
            ? { editor: toEditor(column.editor, column.options) }
            : {}),
        ...(column.tooltip !== undefined && column.tooltip !== false
            ? { tooltip: column.tooltip }
            : {}),
        ...(filter !== undefined ? { filter } : {}),
    };
}

export function resolveConfigGridColumnDefs(
    columns: readonly CoreDemoGridColumnDef[],
): ColDef<CoreDemoGridRow>[] {
    return resolveGridColumns(columns.map(toColumnSpec), {
        gridId: CONFIG_GRID_ID,
    });
}
