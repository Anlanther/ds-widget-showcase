import type { GridState } from "ag-grid-community";
import type { WidgetStateSnapshot } from "@shared-state/shared-state";
import {
    isGridTooltipContent,
    type GridColumnSpec,
} from "../columns/grid-column.model";
import { validateGridColumnSpecs } from "../columns/grid-column-spec.validation";

export const GRID_STATE_SCHEMA_VERSION = 1;

export const PERSISTED_GRID_STATE_KEYS = [
    "columnOrder",
    "columnPinning",
    "columnSizing",
    "columnVisibility",
    "columnHeaderName",
    "sort",
    "filter",
    "rowGroup",
    "aggregation",
    "pivot",
    "showValuesAs",
] as const;

export type PersistedGridStateKey = (typeof PERSISTED_GRID_STATE_KEYS)[number];

export interface PersistedGridStatePayload {
    readonly view?: GridState;
    readonly columnDefinitions?: readonly GridColumnSpec<never>[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function filterStringArray(
    value: unknown,
    allowed?: ReadonlySet<string>,
): string[] {
    if (!Array.isArray(value)) {
        return [];
    }
    const values = value.filter(
        (item): item is string => typeof item === "string",
    );
    return allowed ? values.filter((item) => allowed.has(item)) : values;
}

function filterColumnItems(
    value: readonly unknown[],
    allowed?: ReadonlySet<string>,
): Record<string, unknown>[] {
    return value.filter(
        (item): item is Record<string, unknown> =>
            isRecord(item) &&
            typeof item["colId"] === "string" &&
            (!allowed || allowed.has(item["colId"])),
    );
}

function filterRecordKeys(
    value: unknown,
    allowed?: ReadonlySet<string>,
): Record<string, unknown> {
    if (!isRecord(value)) {
        return {};
    }
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
        if (!allowed || allowed.has(key)) {
            result[key] = item;
        }
    }
    return result;
}

export function selectPersistedGridState(state: GridState): GridState {
    const result: Record<string, unknown> = {};
    if (state.version) {
        result["version"] = state.version;
    }
    for (const key of PERSISTED_GRID_STATE_KEYS) {
        const value = state[key];
        if (value !== undefined) {
            result[key] = value;
        }
    }
    return result as GridState;
}

export function sanitizePersistedGridState(
    state: GridState | undefined,
    columnIds?: ReadonlySet<string>,
): GridState | undefined {
    if (!state) {
        return undefined;
    }
    const result: Record<string, unknown> = {};
    if (state.version) {
        result["version"] = state.version;
    }
    const allowed = columnIds;
    const order = state.columnOrder;
    if (order && isRecord(order)) {
        result["columnOrder"] = {
            orderedColIds: filterStringArray(order["orderedColIds"], allowed),
        };
    }
    const pinning = state.columnPinning;
    if (pinning && isRecord(pinning)) {
        result["columnPinning"] = {
            leftColIds: filterStringArray(pinning["leftColIds"], allowed),
            rightColIds: filterStringArray(pinning["rightColIds"], allowed),
        };
    }
    const visibility = state.columnVisibility;
    if (visibility && isRecord(visibility)) {
        result["columnVisibility"] = {
            hiddenColIds: filterStringArray(
                visibility["hiddenColIds"],
                allowed,
            ),
        };
    }
    const sizing = state.columnSizing;
    if (
        sizing &&
        isRecord(sizing) &&
        Array.isArray(sizing["columnSizingModel"])
    ) {
        result["columnSizing"] = {
            columnSizingModel: filterColumnItems(
                sizing["columnSizingModel"] as readonly unknown[],
                allowed,
            ),
        };
    }
    const sort = state.sort;
    if (sort && isRecord(sort) && Array.isArray(sort["sortModel"])) {
        result["sort"] = {
            sortModel: filterColumnItems(
                sort["sortModel"] as readonly unknown[],
                allowed,
            ),
        };
    }
    const filter = state.filter;
    if (filter && isRecord(filter)) {
        const filterModel = filter["filterModel"];
        if (isRecord(filterModel)) {
            result["filter"] = {
                ...filter,
                filterModel: filterRecordKeys(filterModel, allowed),
            };
        } else {
            result["filter"] = filter;
        }
    }
    const rowGroup = state.rowGroup;
    if (rowGroup && isRecord(rowGroup)) {
        result["rowGroup"] = {
            groupColIds: filterStringArray(rowGroup["groupColIds"], allowed),
        };
    }
    const aggregation = state.aggregation;
    if (
        aggregation &&
        isRecord(aggregation) &&
        Array.isArray(aggregation["aggregationModel"])
    ) {
        result["aggregation"] = {
            aggregationModel: filterColumnItems(
                aggregation["aggregationModel"] as readonly unknown[],
                allowed,
            ),
        };
    }
    const pivot = state.pivot;
    if (pivot && isRecord(pivot)) {
        result["pivot"] = {
            ...pivot,
            pivotColIds: filterStringArray(pivot["pivotColIds"], allowed),
        };
    }
    const showValuesAs = state.showValuesAs;
    if (
        showValuesAs &&
        isRecord(showValuesAs) &&
        Array.isArray(showValuesAs["showValuesAsModel"])
    ) {
        result["showValuesAs"] = {
            showValuesAsModel: filterColumnItems(
                showValuesAs["showValuesAsModel"] as readonly unknown[],
                allowed,
            ),
        };
    }
    const headerName = state.columnHeaderName;
    if (
        headerName &&
        isRecord(headerName) &&
        Array.isArray(headerName["headerNames"])
    ) {
        result["columnHeaderName"] = {
            headerNames: filterColumnItems(
                headerName["headerNames"] as readonly unknown[],
                allowed,
            ),
        };
    }
    return result as GridState;
}

function serializableColumnSpec<TData>(
    spec: GridColumnSpec<TData>,
): GridColumnSpec<never> {
    const result: Record<string, unknown> = {
        id: spec.id,
        header: spec.header,
    };
    if (spec.field !== undefined) {
        result["field"] = spec.field;
    }
    if (spec.kinds !== undefined) {
        result["kinds"] = spec.kinds;
    }
    if (spec.currency !== undefined) {
        result["currency"] = spec.currency;
    }
    if (typeof spec.editable === "boolean") {
        result["editable"] = spec.editable;
    }
    if (spec.bulkEditable !== undefined) {
        result["bulkEditable"] = spec.bulkEditable;
    }
    if (spec.editor) {
        result["editor"] = {
            kind: spec.editor.kind,
            ...(spec.editor.allowBlank !== undefined
                ? { allowBlank: spec.editor.allowBlank }
                : {}),
            ...(spec.editor.options ? { options: spec.editor.options } : {}),
            ...(spec.editor.validators
                ? { validators: spec.editor.validators }
                : {}),
        };
    }
    if (spec.options) {
        result["options"] = spec.options;
    }
    if (spec.action) {
        result["action"] = spec.action;
    }
    if (spec.actions) {
        result["actions"] = spec.actions;
    }
    if (spec.enableRowGroup !== undefined) {
        result["enableRowGroup"] = spec.enableRowGroup;
    }
    if (spec.enablePivot !== undefined) {
        result["enablePivot"] = spec.enablePivot;
    }
    if (spec.enableValue !== undefined) {
        result["enableValue"] = spec.enableValue;
    }
    if (spec.aggFunc !== undefined && typeof spec.aggFunc === "string") {
        result["aggFunc"] = spec.aggFunc;
    }
    if (spec.rowDrag !== undefined) {
        result["rowDrag"] = spec.rowDrag;
    }
    if (spec.columnGroupShow !== undefined) {
        result["columnGroupShow"] = spec.columnGroupShow;
    }
    if (
        spec.tooltip === true ||
        typeof spec.tooltip === "string" ||
        isGridTooltipContent(spec.tooltip)
    ) {
        result["tooltip"] = spec.tooltip;
    }
    if (spec.width !== undefined) {
        result["width"] = spec.width;
    }
    if (spec.minWidth !== undefined) {
        result["minWidth"] = spec.minWidth;
    }
    if (spec.flex !== undefined) {
        result["flex"] = spec.flex;
    }
    if (spec.align !== undefined) {
        result["align"] = spec.align;
    }
    if (spec.filter !== undefined) {
        result["filter"] = spec.filter;
    }
    if (spec.sortable !== undefined) {
        result["sortable"] = spec.sortable;
    }
    if (spec.hide !== undefined) {
        result["hide"] = spec.hide;
    }
    if (spec.pinned !== undefined) {
        result["pinned"] = spec.pinned;
    }
    return result as unknown as GridColumnSpec<never>;
}

export function serializeGridColumnSpecs<TData>(
    specs: readonly GridColumnSpec<TData>[],
): readonly GridColumnSpec<never>[] {
    return specs.map((spec) => serializableColumnSpec(spec));
}

/**
 * Restores persisted column definition changes against the current base specs.
 * Callback fields such as tooltips and formatters are not serializable, so the
 * base spec for each column is used as the starting point and saved serializable
 * fields are applied on top. Unknown ids are ignored and new base columns are
 * appended so saved state survives column additions.
 */
export function restoreGridColumnSpecs<TData>(
    baseSpecs: readonly GridColumnSpec<TData>[],
    snapshot: WidgetStateSnapshot | undefined,
): readonly GridColumnSpec<TData>[] {
    const saved = parseGridStateSnapshot(snapshot)?.columnDefinitions;
    if (!saved || saved.length === 0) {
        return baseSpecs;
    }
    const baseById = new Map(baseSpecs.map((spec) => [spec.id, spec]));
    const restored: GridColumnSpec<TData>[] = [];
    for (const raw of saved) {
        const baseSpec = baseById.get(raw.id);
        if (!baseSpec) {
            continue;
        }
        const savedSpec = raw as unknown as Partial<GridColumnSpec<TData>>;
        restored.push({ ...baseSpec, ...savedSpec, id: baseSpec.id });
        baseById.delete(raw.id);
    }
    restored.push(...baseById.values());
    if (restored.length === 0 || validateGridColumnSpecs(restored).length > 0) {
        return baseSpecs;
    }
    return restored;
}

export function buildGridStateSnapshot(
    payload: PersistedGridStatePayload,
): WidgetStateSnapshot {
    const state: Record<string, unknown> = {};
    if (payload.view) {
        state["view"] = selectPersistedGridState(payload.view);
    }
    if (payload.columnDefinitions && payload.columnDefinitions.length > 0) {
        state["columnDefinitions"] = payload.columnDefinitions;
    }
    return {
        schemaVersion: GRID_STATE_SCHEMA_VERSION,
        state,
    };
}

export function parseGridStateSnapshot(
    snapshot: WidgetStateSnapshot | undefined,
): PersistedGridStatePayload | undefined {
    if (!snapshot || !isRecord(snapshot.state)) {
        return undefined;
    }
    const raw = snapshot.state;
    const view = isRecord(raw["view"]) ? (raw["view"] as GridState) : undefined;
    const rawDefinitions = raw["columnDefinitions"];
    const columnDefinitions = Array.isArray(rawDefinitions)
        ? (rawDefinitions.filter(
              isRecord,
          ) as unknown as readonly GridColumnSpec<never>[])
        : undefined;
    if (!view && !columnDefinitions) {
        return undefined;
    }
    return {
        ...(view ? { view } : {}),
        ...(columnDefinitions ? { columnDefinitions } : {}),
    };
}

export function initialGridStateFromSnapshot(
    snapshot: WidgetStateSnapshot | undefined,
    columnIds?: ReadonlySet<string>,
): GridState | undefined {
    const payload = parseGridStateSnapshot(snapshot);
    return sanitizePersistedGridState(payload?.view, columnIds);
}
