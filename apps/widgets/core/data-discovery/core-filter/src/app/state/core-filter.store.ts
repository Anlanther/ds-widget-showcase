import { Injectable, computed, inject, resource } from "@angular/core";
import type { Signal } from "@angular/core";
import {
    CoreDemoService,
    type FilterOption,
} from "@core-demo-service/core-demo-service";
import { DateService } from "@date-service/date-service";
import type {
    DsAutocompleteOption,
    DsSelectOption,
} from "@design-system/forms";
import { firstValueFrom } from "rxjs";
import {
    PersistedWidgetState,
    WidgetStateService,
} from "@shared-state/shared-state";
import {
    CORE_FILTER_DEFAULT_STATE,
    CORE_FILTER_STATE_SCHEMA_VERSION,
} from "../constants/core-filter.constants";
import {
    CORE_FILTER_CONFIGS,
    CORE_FILTER_DEFAULT_FACTORIES,
} from "../constants/core-filter-defaults.constants";
import { CORE_FILTER_KEYS } from "../constants/core-filter-keys.constants";
import {
    CORE_FILTER_LAYOUT_SCHEMA_VERSION,
    CORE_FILTER_LAYOUT_STATE_DEFAULT,
} from "../constants/core-filter-layout.constants";
import {
    CORE_FILTER_SNAPSHOTS_SCHEMA_VERSION,
    CORE_FILTER_SNAPSHOT_LIMIT,
} from "../constants/core-filter-snapshots.constants";
import { parseCoreFilterLayoutState } from "../models/core-filter-layout.model";
import type {
    CoreFilterLayoutMode,
    CoreFilterLayoutState,
} from "../models/core-filter-layout.model";
import {
    CORE_FILTER_EMPTY_SNAPSHOTS_STATE,
    parseCoreFilterSnapshotsState,
} from "../models/core-filter-snapshot.model";
import type {
    CoreFilterSnapshot,
    CoreFilterSnapshotsState,
} from "../models/core-filter-snapshot.model";
import type {
    CoreActiveFilterEntry,
    CoreFilterKey,
    CoreFilterValueMap,
    CoreRatingValue,
    CoreSavedFilters,
} from "../models/core-filter-option.model";
import {
    isCoreFilterWidgetState,
    parseCoreFilterWidgetState,
} from "../models/core-filter-widget.model";
import type { CoreFilterWidgetState } from "../models/core-filter-widget.model";
import {
    buildCoreFilterBroadcast,
    formatCoreFilterBroadcast,
} from "./core-filter-broadcast";
import {
    addCoreFilterSnapshot,
    createCoreFilterSnapshot,
    isCoreFilterSnapshotDirty,
    normalizeCoreFilterSnapshotName,
    removeCoreFilterSnapshot,
    setActiveCoreFilterSnapshot,
    updateActiveCoreFilterSnapshot,
    validateCoreFilterSnapshotCreation,
} from "./core-filter-snapshots";
import {
    cloneCoreSavedFilters,
    normalizeCoreSavedFilters,
    withCoreFilterValue,
    withoutCoreFilter,
} from "./core-filter-state";

export interface CoreFilterStateKeys {
    readonly filters: () => string;
    readonly snapshots: () => string;
    readonly layout: () => string;
}

const EMPTY_FILTER_OPTIONS: readonly FilterOption[] = [];

function filterOptionsErrorMessage(error: Error | undefined): string | null {
    return error ? error.message : null;
}

@Injectable()
export class CoreFilterStore {
    private readonly widgetState = inject(WidgetStateService);
    private readonly demoService = inject(CoreDemoService);
    private connectedHostState:
        Signal<CoreFilterWidgetState | undefined> | undefined;
    private persistedStateKey: (() => string) | undefined;
    private persistedSnapshotsKey: (() => string) | undefined;
    private persistedLayoutKey: (() => string) | undefined;

    private readonly persisted =
        new PersistedWidgetState<CoreFilterWidgetState>({
            service: this.widgetState,
            key: () => this.currentKey(),
            schemaVersion: CORE_FILTER_STATE_SCHEMA_VERSION,
            parse: parseCoreFilterWidgetState,
            fallback: () => {
                const seed = this.connectedHostState?.();
                return {
                    activeFilters: normalizeCoreSavedFilters(
                        isCoreFilterWidgetState(seed)
                            ? seed
                            : CORE_FILTER_DEFAULT_STATE,
                    ),
                };
            },
            debugName: "coreFilterStore.persisted",
        });
    private readonly persistedSnapshots =
        new PersistedWidgetState<CoreFilterSnapshotsState>({
            service: this.widgetState,
            key: () => this.currentSnapshotsKey(),
            schemaVersion: CORE_FILTER_SNAPSHOTS_SCHEMA_VERSION,
            parse: parseCoreFilterSnapshotsState,
            fallback: () => CORE_FILTER_EMPTY_SNAPSHOTS_STATE,
            debugName: "coreFilterStore.persistedSnapshots",
        });
    private readonly persistedLayout =
        new PersistedWidgetState<CoreFilterLayoutState>({
            service: this.widgetState,
            key: () => this.currentLayoutKey(),
            schemaVersion: CORE_FILTER_LAYOUT_SCHEMA_VERSION,
            parse: parseCoreFilterLayoutState,
            fallback: () => CORE_FILTER_LAYOUT_STATE_DEFAULT,
            debugName: "coreFilterStore.persistedLayout",
        });

    readonly activeFilters = computed<CoreSavedFilters>(
        () => this.persisted.state().activeFilters,
        { debugName: "coreFilterStore.filters" },
    );
    readonly activeFilterEntries = computed<readonly CoreActiveFilterEntry[]>(
        () => {
            const filters = this.activeFilters();
            const entries: CoreActiveFilterEntry[] = [];
            if (filters.country !== undefined) {
                entries.push({
                    key: "country",
                    value: filters.country,
                    config: CORE_FILTER_CONFIGS.country,
                });
            }
            if (filters.date !== undefined) {
                entries.push({
                    key: "date",
                    value: filters.date,
                    config: CORE_FILTER_CONFIGS.date,
                });
            }
            if (filters.industry !== undefined) {
                entries.push({
                    key: "industry",
                    value: filters.industry,
                    config: CORE_FILTER_CONFIGS.industry,
                });
            }
            if (filters.company !== undefined) {
                entries.push({
                    key: "company",
                    value: filters.company,
                    config: CORE_FILTER_CONFIGS.company,
                });
            }
            if (filters.rating !== undefined) {
                entries.push({
                    key: "rating",
                    value: filters.rating,
                    config: CORE_FILTER_CONFIGS.rating,
                });
            }
            return entries;
        },
        { debugName: "coreFilterStore.activeFilterEntries" },
    );
    readonly activeFilterCount = computed(
        () => this.activeFilterEntries().length,
        { debugName: "coreFilterStore.activeFilterCount" },
    );
    readonly inactiveFilterOptions = computed<readonly DsSelectOption[]>(
        () => {
            const active = this.activeFilters();
            return CORE_FILTER_KEYS.filter(
                (key) => active[key] === undefined,
            ).map((key) => ({
                value: key,
                label: CORE_FILTER_CONFIGS[key].displayName,
            }));
        },
        { debugName: "coreFilterStore.inactiveFilterOptions" },
    );
    readonly filterCountLabel = computed(
        () => {
            const count = this.activeFilterCount();
            if (count === 0) {
                return "No active filters";
            }
            return `${count} active ${count === 1 ? "filter" : "filters"}`;
        },
        { debugName: "coreFilterStore.filterCountLabel" },
    );
    readonly broadcastPayload = computed(
        () => buildCoreFilterBroadcast(this.activeFilters()),
        { debugName: "coreFilterStore.broadcastPayload" },
    );
    readonly broadcastText = computed(
        () => formatCoreFilterBroadcast(this.broadcastPayload()),
        { debugName: "coreFilterStore.broadcastText" },
    );
    readonly canBroadcast = computed(() => this.broadcastPayload().length > 0, {
        debugName: "coreFilterStore.canBroadcast",
    });
    readonly snapshotsState = computed(() => this.persistedSnapshots.state(), {
        debugName: "coreFilterStore.snapshotsState",
    });
    readonly snapshots = computed(() => this.snapshotsState().snapshots, {
        debugName: "coreFilterStore.snapshots",
    });
    readonly activeSnapshotId = computed(
        () => {
            const state = this.snapshotsState();
            return state.snapshots.some(
                (snapshot) => snapshot.id === state.activeSnapshotId,
            )
                ? state.activeSnapshotId
                : null;
        },
        { debugName: "coreFilterStore.activeSnapshotId" },
    );
    readonly activeSnapshot = computed<CoreFilterSnapshot | null>(
        () => {
            const id = this.activeSnapshotId();
            return (
                this.snapshots().find((snapshot) => snapshot.id === id) ?? null
            );
        },
        { debugName: "coreFilterStore.activeSnapshot" },
    );
    readonly isActiveSnapshotDirty = computed(
        () =>
            isCoreFilterSnapshotDirty(
                this.snapshotsState(),
                this.activeFilters(),
            ),
        { debugName: "coreFilterStore.isActiveSnapshotDirty" },
    );
    readonly hasSnapshotCapacity = computed(
        () => this.snapshots().length < CORE_FILTER_SNAPSHOT_LIMIT,
        { debugName: "coreFilterStore.hasSnapshotCapacity" },
    );
    readonly layoutMode = computed<CoreFilterLayoutMode>(
        () => this.persistedLayout.state().layoutMode,
        { debugName: "coreFilterStore.layoutMode" },
    );

    private readonly countryOptionsResource = resource({
        params: () =>
            this.activeFilters().country !== undefined ? true : undefined,
        loader: () => firstValueFrom(this.demoService.listCountries()),
        defaultValue: EMPTY_FILTER_OPTIONS,
        debugName: "coreFilterStore.countryOptionsResource",
    });
    private readonly industryOptionsResource = resource({
        params: () =>
            this.activeFilters().industry !== undefined ? true : undefined,
        loader: () => firstValueFrom(this.demoService.listIndustries()),
        defaultValue: EMPTY_FILTER_OPTIONS,
        debugName: "coreFilterStore.industryOptionsResource",
    });

    readonly countryOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.countryOptionsResource.error() !== undefined
                ? EMPTY_FILTER_OPTIONS
                : this.countryOptionsResource.value(),
        { debugName: "coreFilterStore.countryOptions" },
    );
    readonly countryOptionsLoading = this.countryOptionsResource.isLoading;
    readonly countryOptionsError = computed(
        () => filterOptionsErrorMessage(this.countryOptionsResource.error()),
        { debugName: "coreFilterStore.countryOptionsError" },
    );
    readonly industryOptions = computed<readonly DsAutocompleteOption[]>(
        () =>
            this.industryOptionsResource.error() !== undefined
                ? EMPTY_FILTER_OPTIONS
                : this.industryOptionsResource.value(),
        { debugName: "coreFilterStore.industryOptions" },
    );
    readonly industryOptionsLoading = this.industryOptionsResource.isLoading;
    readonly industryOptionsError = computed(
        () => filterOptionsErrorMessage(this.industryOptionsResource.error()),
        { debugName: "coreFilterStore.industryOptionsError" },
    );

    bindHostState(
        hostState: Signal<CoreFilterWidgetState | undefined>,
        keys: CoreFilterStateKeys,
    ): void {
        this.connectedHostState = hostState;
        this.persistedStateKey = keys.filters;
        this.persistedSnapshotsKey = keys.snapshots;
        this.persistedLayoutKey = keys.layout;
    }

    setLayoutMode(layoutMode: CoreFilterLayoutMode): void {
        if (this.layoutMode() === layoutMode) {
            return;
        }
        this.persistedLayout.set({ layoutMode });
    }

    reloadCountryOptions(): void {
        this.countryOptionsResource.reload();
    }

    reloadIndustryOptions(): void {
        this.industryOptionsResource.reload();
    }

    addFilter(key: CoreFilterKey): void {
        const current = this.activeFilters();
        if (current[key] !== undefined) {
            return;
        }
        const value = CORE_FILTER_DEFAULT_FACTORIES[key]();
        this.setFilters(withCoreFilterValue(current, key, value));
    }

    removeFilter(key: CoreFilterKey): void {
        const current = this.activeFilters();
        if (current[key] === undefined) {
            return;
        }
        this.setFilters(withoutCoreFilter(current, key));
    }

    clearFilters(): void {
        if (Object.keys(this.activeFilters()).length === 0) {
            return;
        }
        this.setFilters({});
    }

    updateCountry(value: readonly string[]): void {
        this.updateFilter("country", [...value]);
    }

    updateDate(value: string | null): void {
        this.updateFilter("date", value);
    }

    updateIndustry(value: string): void {
        this.updateFilter("industry", value);
    }

    updateCompany(value: readonly string[]): void {
        this.updateFilter("company", [...value]);
    }

    updateRating(value: CoreRatingValue): void {
        this.updateFilter("rating", { ...value });
    }

    createSnapshot(name: string): boolean {
        const trimmed = normalizeCoreFilterSnapshotName(name);
        if (
            validateCoreFilterSnapshotCreation(trimmed, this.snapshots()) !==
            undefined
        ) {
            return false;
        }
        const snapshot = createCoreFilterSnapshot({
            id: this.nextSnapshotId(),
            name: trimmed,
            filters: this.activeFilters(),
            nowISO: DateService.nowISO(),
        });
        this.persistedSnapshots.update((state) =>
            addCoreFilterSnapshot(state, snapshot),
        );
        return true;
    }

    updateActiveSnapshot(): boolean {
        const active = this.activeSnapshot();
        if (!active || !this.isActiveSnapshotDirty()) {
            return false;
        }
        this.persistedSnapshots.update((state) =>
            updateActiveCoreFilterSnapshot(
                state,
                this.activeFilters(),
                DateService.nowISO(),
            ),
        );
        return true;
    }

    deleteSnapshot(snapshotId: string): void {
        if (!this.snapshots().some((snapshot) => snapshot.id === snapshotId)) {
            return;
        }
        this.persistedSnapshots.update((state) =>
            removeCoreFilterSnapshot(state, snapshotId),
        );
    }

    switchSnapshot(snapshotId: string | null): boolean {
        if (snapshotId !== null) {
            const snapshot = this.snapshots().find(
                (item) => item.id === snapshotId,
            );
            if (!snapshot) {
                return false;
            }
            this.setFilters(cloneCoreSavedFilters(snapshot.filters));
        }
        this.persistedSnapshots.update((state) =>
            setActiveCoreFilterSnapshot(state, snapshotId),
        );
        return true;
    }

    private updateFilter<K extends CoreFilterKey>(
        key: K,
        value: CoreFilterValueMap[K],
    ): void {
        const current = this.activeFilters();
        if (current[key] === undefined) {
            return;
        }
        this.setFilters(withCoreFilterValue(current, key, value));
    }

    private setFilters(filters: CoreSavedFilters): void {
        this.persisted.update(() => ({ activeFilters: filters }));
    }

    private nextSnapshotId(): string {
        const uuid = globalThis.crypto?.randomUUID?.();
        if (uuid) {
            return `snapshot-${uuid}`;
        }
        return `snapshot-${DateService.nowMillis()}-${Math.random()
            .toString(36)
            .slice(2)}`;
    }

    private currentKey(): string {
        if (!this.persistedStateKey) {
            throw new Error(
                "CoreFilterStore.bindHostState() must be called before reading persisted state.",
            );
        }
        return this.persistedStateKey();
    }

    private currentSnapshotsKey(): string {
        if (!this.persistedSnapshotsKey) {
            throw new Error(
                "CoreFilterStore.bindHostState() must be called before reading persisted snapshots.",
            );
        }
        return this.persistedSnapshotsKey();
    }

    private currentLayoutKey(): string {
        if (!this.persistedLayoutKey) {
            throw new Error(
                "CoreFilterStore.bindHostState() must be called before reading persisted layout.",
            );
        }
        return this.persistedLayoutKey();
    }
}
