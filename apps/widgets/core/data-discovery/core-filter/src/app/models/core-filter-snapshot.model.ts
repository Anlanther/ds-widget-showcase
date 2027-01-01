import { CORE_FILTER_SNAPSHOTS_SCHEMA_VERSION } from "../constants/core-filter-snapshots.constants";
import { cloneCoreSavedFilters } from "../state/core-filter-state";
import { isCoreSavedFilters } from "./core-filter-widget.model";
import type { CoreSavedFilters } from "./core-filter-option.model";

export interface CoreFilterSnapshot {
    readonly id: string;
    readonly name: string;
    readonly filters: CoreSavedFilters;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface CoreFilterSnapshotsState {
    readonly snapshots: readonly CoreFilterSnapshot[];
    readonly activeSnapshotId: string | null;
}

export const CORE_FILTER_EMPTY_SNAPSHOTS_STATE: CoreFilterSnapshotsState = {
    snapshots: [],
    activeSnapshotId: null,
};

export function parseCoreFilterSnapshotsState(
    value: unknown,
    schemaVersion: number,
): CoreFilterSnapshotsState | undefined {
    if (schemaVersion !== CORE_FILTER_SNAPSHOTS_SCHEMA_VERSION) {
        return undefined;
    }
    return isCoreFilterSnapshotsState(value)
        ? cloneCoreFilterSnapshotsState(value)
        : undefined;
}

export function isCoreFilterSnapshotsState(
    value: unknown,
): value is CoreFilterSnapshotsState {
    if (!isRecord(value) || !Array.isArray(value["snapshots"])) {
        return false;
    }
    const ids = new Set<string>();
    for (const snapshot of value["snapshots"]) {
        if (!isCoreFilterSnapshot(snapshot) || ids.has(snapshot.id)) {
            return false;
        }
        ids.add(snapshot.id);
    }
    const activeSnapshotId = value["activeSnapshotId"];
    return (
        activeSnapshotId === null ||
        typeof activeSnapshotId === "string"
    );
}

export function isCoreFilterSnapshot(
    value: unknown,
): value is CoreFilterSnapshot {
    return (
        isRecord(value) &&
        isNonEmptyString(value["id"]) &&
        isNonEmptyString(value["name"]) &&
        isCoreSavedFilters(value["filters"]) &&
        isNonEmptyString(value["createdAt"]) &&
        isNonEmptyString(value["updatedAt"])
    );
}

export function cloneCoreFilterSnapshot(
    snapshot: CoreFilterSnapshot,
): CoreFilterSnapshot {
    return {
        id: snapshot.id,
        name: snapshot.name,
        filters: cloneCoreSavedFilters(snapshot.filters),
        createdAt: snapshot.createdAt,
        updatedAt: snapshot.updatedAt,
    };
}

export function cloneCoreFilterSnapshotsState(
    state: CoreFilterSnapshotsState,
): CoreFilterSnapshotsState {
    const snapshots = state.snapshots.map(cloneCoreFilterSnapshot);
    const activeSnapshotId =
        state.activeSnapshotId !== null &&
        snapshots.some((snapshot) => snapshot.id === state.activeSnapshotId)
            ? state.activeSnapshotId
            : null;
    return { snapshots, activeSnapshotId };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}
