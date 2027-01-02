import {
    CORE_FILTER_SNAPSHOT_LIMIT,
    CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH,
} from "../constants/core-filter-snapshots.constants";
import {
    defaultWkSavedViewName,
    normalizeWkSavedViewName,
    validateWkSavedViewCreation,
    validateWkSavedViewName,
} from "@widget-kit/saved-views";
import type { WkSavedViewNameError } from "@widget-kit/saved-views";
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

export type CoreFilterSnapshotNameError = WkSavedViewNameError;

const CORE_FILTER_SNAPSHOT_LIMITS = {
    maxViews: CORE_FILTER_SNAPSHOT_LIMIT,
    nameMaxLength: CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH,
} as const;

export interface CreateCoreFilterSnapshotInput {
    readonly id: string;
    readonly name: string;
    readonly filters: CoreSavedFilters;
    readonly nowISO: string;
}

export function normalizeCoreFilterSnapshotName(name: string): string {
    return normalizeWkSavedViewName(name);
}

export function validateCoreFilterSnapshotName(
    name: string,
    snapshots: readonly CoreFilterSnapshot[],
    ignoreId?: string,
): CoreFilterSnapshotNameError | undefined {
    return validateWkSavedViewName(name, snapshots, {
        nameMaxLength: CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH,
        ignoreId,
    });
}

export function validateCoreFilterSnapshotCreation(
    name: string,
    snapshots: readonly CoreFilterSnapshot[],
): CoreFilterSnapshotNameError | undefined {
    return validateWkSavedViewCreation(
        name,
        snapshots,
        CORE_FILTER_SNAPSHOT_LIMITS,
    );
}

export function defaultCoreFilterSnapshotName(
    snapshots: readonly CoreFilterSnapshot[],
): string {
    return defaultWkSavedViewName(snapshots, "Snapshot");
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
