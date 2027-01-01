import {
    CORE_FILTER_SNAPSHOT_LIMIT,
    CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH,
} from "../constants/core-filter-snapshots.constants";
import {
    cloneCoreFilterSnapshot,
    cloneCoreFilterSnapshotsState,
} from "../models/core-filter-snapshot.model";
import type {
    CoreFilterSnapshot,
    CoreFilterSnapshotsState,
} from "../models/core-filter-snapshot.model";
import { cloneCoreSavedFilters } from "./core-filter-state";
import type { CoreSavedFilters } from "../models/core-filter-option.model";

export type CoreFilterSnapshotNameError =
    "required" | "tooLong" | "duplicate" | "limit";

export interface CreateCoreFilterSnapshotInput {
    readonly id: string;
    readonly name: string;
    readonly filters: CoreSavedFilters;
    readonly nowISO: string;
}

export function normalizeCoreFilterSnapshotName(name: string): string {
    return name.trim();
}

export function validateCoreFilterSnapshotName(
    name: string,
    snapshots: readonly CoreFilterSnapshot[],
    ignoreId?: string,
): CoreFilterSnapshotNameError | undefined {
    const trimmed = normalizeCoreFilterSnapshotName(name);
    if (trimmed.length === 0) {
        return "required";
    }
    if (trimmed.length > CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH) {
        return "tooLong";
    }
    const normalized = trimmed.toLocaleLowerCase();
    if (
        snapshots.some(
            (snapshot) =>
                snapshot.id !== ignoreId &&
                snapshot.name.trim().toLocaleLowerCase() === normalized,
        )
    ) {
        return "duplicate";
    }
    return undefined;
}

export function validateCoreFilterSnapshotCreation(
    name: string,
    snapshots: readonly CoreFilterSnapshot[],
): CoreFilterSnapshotNameError | undefined {
    if (snapshots.length >= CORE_FILTER_SNAPSHOT_LIMIT) {
        return "limit";
    }
    return validateCoreFilterSnapshotName(name, snapshots);
}

export function defaultCoreFilterSnapshotName(
    snapshots: readonly CoreFilterSnapshot[],
): string {
    const names = new Set(
        snapshots.map((snapshot) => snapshot.name.trim().toLocaleLowerCase()),
    );
    let index = 1;
    while (names.has(`snapshot ${index}`)) {
        index += 1;
    }
    return `Snapshot ${index}`;
}

export function createCoreFilterSnapshot(
    input: CreateCoreFilterSnapshotInput,
): CoreFilterSnapshot {
    return {
        id: input.id,
        name: normalizeCoreFilterSnapshotName(input.name),
        filters: cloneCoreSavedFilters(input.filters),
        createdAt: input.nowISO,
        updatedAt: input.nowISO,
    };
}

export function addCoreFilterSnapshot(
    state: CoreFilterSnapshotsState,
    snapshot: CoreFilterSnapshot,
): CoreFilterSnapshotsState {
    const current = cloneCoreFilterSnapshotsState(state);
    return {
        snapshots: [...current.snapshots, cloneCoreFilterSnapshot(snapshot)],
        activeSnapshotId: snapshot.id,
    };
}

export function updateCoreFilterSnapshot(
    state: CoreFilterSnapshotsState,
    snapshotId: string,
    filters: CoreSavedFilters,
    updatedAt: string,
): CoreFilterSnapshotsState {
    const current = cloneCoreFilterSnapshotsState(state);
    if (!current.snapshots.some((snapshot) => snapshot.id === snapshotId)) {
        return state;
    }
    return {
        snapshots: current.snapshots.map((snapshot) =>
            snapshot.id === snapshotId
                ? {
                      ...snapshot,
                      filters: cloneCoreSavedFilters(filters),
                      updatedAt,
                  }
                : snapshot,
        ),
        activeSnapshotId: current.activeSnapshotId,
    };
}

export function updateActiveCoreFilterSnapshot(
    state: CoreFilterSnapshotsState,
    filters: CoreSavedFilters,
    updatedAt: string,
): CoreFilterSnapshotsState {
    const activeId = state.activeSnapshotId;
    if (activeId === null) {
        return state;
    }
    return updateCoreFilterSnapshot(state, activeId, filters, updatedAt);
}

export function removeCoreFilterSnapshot(
    state: CoreFilterSnapshotsState,
    snapshotId: string,
): CoreFilterSnapshotsState {
    const current = cloneCoreFilterSnapshotsState(state);
    if (!current.snapshots.some((snapshot) => snapshot.id === snapshotId)) {
        return state;
    }
    return {
        snapshots: current.snapshots.filter(
            (snapshot) => snapshot.id !== snapshotId,
        ),
        activeSnapshotId:
            current.activeSnapshotId === snapshotId
                ? null
                : current.activeSnapshotId,
    };
}

export function setActiveCoreFilterSnapshot(
    state: CoreFilterSnapshotsState,
    snapshotId: string | null,
): CoreFilterSnapshotsState {
    if (
        snapshotId !== null &&
        !state.snapshots.some((snapshot) => snapshot.id === snapshotId)
    ) {
        return state;
    }
    return {
        snapshots: state.snapshots,
        activeSnapshotId: snapshotId,
    };
}

export function areCoreFilterSnapshotsEqual(
    first: CoreSavedFilters,
    second: CoreSavedFilters,
): boolean {
    if (!optionalStringArrayEqual(first.country, second.country)) {
        return false;
    }
    if (!optionalStringArrayEqual(first.company, second.company)) {
        return false;
    }
    if (first.date !== second.date) {
        return false;
    }
    if (first.industry !== second.industry) {
        return false;
    }
    if (first.rating === undefined || second.rating === undefined) {
        return first.rating === second.rating;
    }
    return (
        first.rating.a === second.rating.a &&
        first.rating.b === second.rating.b &&
        first.rating.c === second.rating.c
    );
}

export function isCoreFilterSnapshotDirty(
    state: CoreFilterSnapshotsState,
    filters: CoreSavedFilters,
): boolean {
    const active = state.snapshots.find(
        (snapshot) => snapshot.id === state.activeSnapshotId,
    );
    if (!active) {
        return false;
    }
    return !areCoreFilterSnapshotsEqual(active.filters, filters);
}

function optionalStringArrayEqual(
    first: readonly string[] | undefined,
    second: readonly string[] | undefined,
): boolean {
    if (first === undefined || second === undefined) {
        return first === second;
    }
    return (
        first.length === second.length &&
        first.every((item, index) => item === second[index])
    );
}
