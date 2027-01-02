import {
    CORE_FILTER_LAYOUT_MODES,
    CORE_FILTER_LAYOUT_SCHEMA_VERSION,
} from "../constants/core-filter-layout.constants";

export type CoreFilterLayoutMode = "vertical" | "horizontal";

export interface CoreFilterLayoutState {
    readonly layoutMode: CoreFilterLayoutMode;
}

export function parseCoreFilterLayoutState(
    value: unknown,
    schemaVersion: number,
): CoreFilterLayoutState | undefined {
    if (schemaVersion !== CORE_FILTER_LAYOUT_SCHEMA_VERSION) {
        return undefined;
    }
    return isCoreFilterLayoutState(value)
        ? { layoutMode: value.layoutMode }
        : undefined;
}

export function isCoreFilterLayoutState(
    value: unknown,
): value is CoreFilterLayoutState {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    return isCoreFilterLayoutMode(
        (value as Record<string, unknown>)["layoutMode"],
    );
}

export function isCoreFilterLayoutMode(
    value: unknown,
): value is CoreFilterLayoutMode {
    return (
        typeof value === "string" &&
        (CORE_FILTER_LAYOUT_MODES as readonly string[]).includes(value)
    );
}
