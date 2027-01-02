import type { ColDef, IErrorValidationParams } from "ag-grid-community";
import { BUILT_IN_GRID_COLUMN_RULES } from "./built-in-rules";
import type {
    GridColumnKind,
    GridColumnRule,
    GridColumnSpec,
    GridEditorSpec,
    GridValidatorSpec,
    ResolveGridColumnsOptions,
} from "./grid-column.model";

function normalizeKinds<TData>(
    spec: GridColumnSpec<TData>,
): readonly GridColumnKind[] {
    if (spec.kinds === undefined) {
        if (spec.action) {
            return ["actions"];
        }
        return ["text"];
    }
    return Array.isArray(spec.kinds)
        ? spec.kinds
        : [spec.kinds as GridColumnKind];
}

export function specHasKind<TData>(
    spec: GridColumnSpec<TData>,
    kind: GridColumnKind,
): boolean {
    return normalizeKinds(spec).includes(kind);
}

function validatorMessage(
    validator: GridValidatorSpec,
    fallback: string,
): string {
    return validator.message ?? fallback;
}

export function validateGridValue<TData>(
    spec: GridColumnSpec<TData>,
    value: unknown,
    data: TData | undefined,
): readonly string[] {
    const errors: string[] = [];
    const validators = spec.editor?.validators ?? [];
    for (const validator of validators) {
        switch (validator.kind) {
            case "required": {
                const empty =
                    value === null ||
                    value === undefined ||
                    (typeof value === "string" && value.trim().length === 0);
                if (empty) {
                    errors.push(
                        validatorMessage(
                            validator,
                            `${spec.header} is required.`,
                        ),
                    );
                }
                break;
            }
            case "min": {
                const min = Number(validator.value);
                if (
                    typeof value === "number" &&
                    Number.isFinite(min) &&
                    value < min
                ) {
                    errors.push(
                        validatorMessage(
                            validator,
                            `${spec.header} must be at least ${min}.`,
                        ),
                    );
                }
                break;
            }
            case "max": {
                const max = Number(validator.value);
                if (
                    typeof value === "number" &&
                    Number.isFinite(max) &&
                    value > max
                ) {
                    errors.push(
                        validatorMessage(
                            validator,
                            `${spec.header} must be at most ${max}.`,
                        ),
                    );
                }
                break;
            }
            case "minLength": {
                const min = Number(validator.value);
                if (
                    typeof value === "string" &&
                    Number.isFinite(min) &&
                    value.length < min
                ) {
                    errors.push(
                        validatorMessage(
                            validator,
                            `${spec.header} must be at least ${min} characters.`,
                        ),
                    );
                }
                break;
            }
            case "maxLength": {
                const max = Number(validator.value);
                if (
                    typeof value === "string" &&
                    Number.isFinite(max) &&
                    value.length > max
                ) {
                    errors.push(
                        validatorMessage(
                            validator,
                            `${spec.header} must be at most ${max} characters.`,
                        ),
                    );
                }
                break;
            }
            case "pattern": {
                if (
                    typeof value === "string" &&
                    typeof validator.value === "string"
                ) {
                    const pattern = new RegExp(validator.value);
                    if (!pattern.test(value)) {
                        errors.push(
                            validatorMessage(
                                validator,
                                `${spec.header} does not match the required format.`,
                            ),
                        );
                    }
                }
                break;
            }
            case "oneOf": {
                const allowed = Array.isArray(validator.value)
                    ? validator.value
                    : [];
                if (
                    value !== null &&
                    value !== undefined &&
                    !allowed.includes(value as string | number)
                ) {
                    errors.push(
                        validatorMessage(
                            validator,
                            `${spec.header} has an unsupported value.`,
                        ),
                    );
                }
                break;
            }
        }
    }
    // Use data to keep the validator signature ready for cross-field rules.
    void data;
    return errors;
}

function editorConfig<TData>(
    spec: GridColumnSpec<TData>,
    editor: GridEditorSpec,
): {
    readonly cellEditor: string;
    readonly cellEditorParams: Record<string, unknown>;
} {
    const validators = editor.validators ?? [];
    const baseParams: Record<string, unknown> = {};
    if (editor.kind === "select" || editor.kind === "richSelect") {
        const options = editor.options ?? spec.options ?? [];
        baseParams["values"] = options.map((option) => option.value);
    }
    if (editor.kind === "number") {
        baseParams["suppressPreventDefault"] = false;
    }
    const getValidationErrors = (
        params: IErrorValidationParams<TData, unknown>,
    ): string[] | null => {
        const errors = [...(params.internalErrors ?? [])];
        if (validators.length > 0) {
            errors.push(
                ...validateGridValue(
                    spec,
                    params.value,
                    params.cellEditorParams.data,
                ),
            );
        }
        return errors.length > 0 ? Array.from(new Set(errors)) : null;
    };
    baseParams["getValidationErrors"] = getValidationErrors;
    switch (editor.kind) {
        case "text":
            return {
                cellEditor: "agTextCellEditor",
                cellEditorParams: baseParams,
            };
        case "number":
            return {
                cellEditor: "agNumberCellEditor",
                cellEditorParams: baseParams,
            };
        case "date":
            return {
                cellEditor: "agDateStringCellEditor",
                cellEditorParams: baseParams,
            };
        case "select":
            return {
                cellEditor: "agSelectCellEditor",
                cellEditorParams: baseParams,
            };
        case "richSelect":
            return {
                cellEditor: "agRichSelectCellEditor",
                cellEditorParams: baseParams,
            };
        case "checkbox":
            return {
                cellEditor: "agCheckboxCellEditor",
                cellEditorParams: baseParams,
            };
    }
}

function resolveEditable<TData>(
    spec: GridColumnSpec<TData>,
): ColDef<TData>["editable"] {
    const editable = spec.editable;
    if (typeof editable === "function") {
        return ((params: { readonly data?: TData; readonly value?: unknown }) =>
            editable({
                data: params.data,
                value: params.value,
            })) as ColDef<TData>["editable"];
    }
    if (editable !== undefined) {
        return editable;
    }
    return spec.editor ? true : false;
}

export function resolveGridColumns<TData = unknown>(
    specs: readonly GridColumnSpec<TData>[],
    options: ResolveGridColumnsOptions<TData> = {},
): ColDef<TData>[] {
    const rules: readonly GridColumnRule<TData>[] = [
        ...(BUILT_IN_GRID_COLUMN_RULES as readonly GridColumnRule<TData>[]),
        ...(options.rulePacks?.flat() ?? []),
        ...(options.columnRules ?? []),
    ];
    return specs.map((spec) => {
        let colDef: ColDef<TData> = {
            colId: spec.id,
            field: (spec.field ?? spec.id) as ColDef<TData>["field"],
            headerName: spec.header,
        };
        // Built-in rules are supplied by callers through rulePacks and prepended
        // by resolveWithBuiltIns. Keep this function pure and rule-order driven.
        for (const rule of rules) {
            if (rule.matches(spec)) {
                colDef = rule.apply(colDef, spec, { gridId: options.gridId });
            }
        }

        if (spec.width !== undefined) {
            colDef.width = spec.width;
        }
        if (spec.minWidth !== undefined) {
            colDef.minWidth = spec.minWidth;
        }
        if (spec.flex !== undefined) {
            colDef.flex = spec.flex;
        }
        if (spec.hide !== undefined) {
            colDef.hide = spec.hide;
        }
        if (spec.pinned !== undefined) {
            colDef.pinned = spec.pinned;
        }
        if (spec.sortable !== undefined) {
            colDef.sortable = spec.sortable;
        }
        if (spec.filter !== undefined) {
            colDef.filter = spec.filter;
        }
        if (spec.align) {
            colDef.cellStyle = {
                ...(typeof colDef.cellStyle === "object" &&
                colDef.cellStyle !== null
                    ? colDef.cellStyle
                    : {}),
                textAlign: spec.align === "end" ? "end" : spec.align,
            };
        }
        if (spec.tooltip !== undefined) {
            const tooltip = spec.tooltip;
            if (tooltip === true) {
                colDef.tooltip = true;
            } else if (typeof tooltip === "string") {
                colDef.tooltip = tooltip;
            } else if (typeof tooltip === "function") {
                colDef.tooltip = (params) =>
                    tooltip({
                        data: params.data,
                        value: params.value,
                    });
            } else {
                colDef.tooltip = () => tooltip;
            }
        }
        if (spec.valueFormatter) {
            colDef.valueFormatter =
                spec.valueFormatter as ColDef<TData>["valueFormatter"];
        }
        if (spec.valueGetter !== undefined) {
            colDef.valueGetter = spec.valueGetter;
        }
        if (spec.valueParser !== undefined) {
            colDef.valueParser = spec.valueParser;
        }
        if (spec.cellClassRules !== undefined) {
            colDef.cellClassRules = spec.cellClassRules;
        }
        if (spec.enableRowGroup !== undefined) {
            colDef.enableRowGroup = spec.enableRowGroup;
        }
        if (spec.enablePivot !== undefined) {
            colDef.enablePivot = spec.enablePivot;
        }
        if (spec.enableValue !== undefined) {
            colDef.enableValue = spec.enableValue;
        }
        if (spec.aggFunc !== undefined) {
            colDef.aggFunc = spec.aggFunc;
        }
        if (spec.rowDrag !== undefined) {
            colDef.rowDrag = spec.rowDrag;
        }
        if (spec.columnGroupShow !== undefined) {
            colDef.columnGroupShow = spec.columnGroupShow;
        }
        if (spec.cellRenderer !== undefined) {
            colDef.cellRenderer = spec.cellRenderer;
        }
        if (spec.cellRendererParams) {
            colDef.cellRendererParams = {
                ...(typeof colDef.cellRendererParams === "object" &&
                colDef.cellRendererParams !== null
                    ? (colDef.cellRendererParams as Record<string, unknown>)
                    : {}),
                ...spec.cellRendererParams,
            };
        }
        if (spec.editor) {
            const editor = editorConfig(spec, spec.editor);
            colDef.editable = resolveEditable(spec);
            colDef.cellEditor = editor.cellEditor;
            colDef.cellEditorParams = {
                ...(typeof colDef.cellEditorParams === "object" &&
                colDef.cellEditorParams !== null
                    ? (colDef.cellEditorParams as Record<string, unknown>)
                    : {}),
                ...editor.cellEditorParams,
            };
        } else if (spec.editable !== undefined) {
            colDef.editable = resolveEditable(spec);
        }
        if (spec.colDef) {
            colDef = { ...colDef, ...spec.colDef };
        }
        return colDef;
    });
}
