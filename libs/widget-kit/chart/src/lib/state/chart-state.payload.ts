import type { WidgetStateSnapshot } from "@shared-state/shared-state";

export const CHART_STATE_SCHEMA_VERSION = 1;

export interface PersistedChartAxisRange {
    readonly min: number;
    readonly max: number;
}

export interface PersistedChartStatePayload {
    readonly seriesVisibility?: Readonly<Record<string, boolean>>;
    readonly pointVisibility?: Readonly<Record<string, boolean>>;
    readonly xAxis?: PersistedChartAxisRange;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function buildChartStateSnapshot(
    payload: PersistedChartStatePayload,
): WidgetStateSnapshot {
    const state: Record<string, unknown> = {};
    if (payload.seriesVisibility) {
        state["seriesVisibility"] = { ...payload.seriesVisibility };
    }
    if (payload.pointVisibility) {
        state["pointVisibility"] = { ...payload.pointVisibility };
    }
    if (payload.xAxis) {
        state["xAxis"] = {
            min: payload.xAxis.min,
            max: payload.xAxis.max,
        };
    }
    return {
        schemaVersion: CHART_STATE_SCHEMA_VERSION,
        state,
    };
}

export function parseChartStateSnapshot(
    snapshot: WidgetStateSnapshot | undefined,
): PersistedChartStatePayload | undefined {
    if (
        !snapshot ||
        snapshot.schemaVersion !== CHART_STATE_SCHEMA_VERSION ||
        !isRecord(snapshot.state)
    ) {
        return undefined;
    }
    const raw = snapshot.state;
    const rawVisibility = raw["seriesVisibility"];
    const seriesVisibility: Record<string, boolean> = {};
    if (isRecord(rawVisibility)) {
        for (const [key, value] of Object.entries(rawVisibility)) {
            if (typeof value === "boolean") {
                seriesVisibility[key] = value;
            }
        }
    }
    const rawPointVisibility = raw["pointVisibility"];
    const pointVisibility: Record<string, boolean> = {};
    if (isRecord(rawPointVisibility)) {
        for (const [key, value] of Object.entries(rawPointVisibility)) {
            if (typeof value === "boolean") {
                pointVisibility[key] = value;
            }
        }
    }
    const rawAxis = raw["xAxis"];
    let xAxis: PersistedChartAxisRange | undefined;
    if (
        isRecord(rawAxis) &&
        typeof rawAxis["min"] === "number" &&
        Number.isFinite(rawAxis["min"]) &&
        typeof rawAxis["max"] === "number" &&
        Number.isFinite(rawAxis["max"])
    ) {
        xAxis = { min: rawAxis["min"], max: rawAxis["max"] };
    }
    const hasVisibility = Object.keys(seriesVisibility).length > 0;
    const hasPointVisibility = Object.keys(pointVisibility).length > 0;
    if (!hasVisibility && !hasPointVisibility && !xAxis) {
        return undefined;
    }
    return {
        ...(hasVisibility ? { seriesVisibility } : {}),
        ...(hasPointVisibility ? { pointVisibility } : {}),
        ...(xAxis ? { xAxis } : {}),
    };
}
