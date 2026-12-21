import { Injectable, computed, inject } from "@angular/core";
import type { Signal } from "@angular/core";
import type { DsSelectOption } from "@design-system/forms";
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
    normalizeCoreSavedFilters,
    withCoreFilterValue,
    withoutCoreFilter,
} from "./core-filter-state";

@Injectable()
export class CoreFilterStore {
    private readonly widgetState = inject(WidgetStateService);
    private connectedHostState:
        Signal<CoreFilterWidgetState | undefined> | undefined;
    private persistedStateKey: (() => string) | undefined;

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

    bindHostState(
        hostState: Signal<CoreFilterWidgetState | undefined>,
        key: () => string,
    ): void {
        this.connectedHostState = hostState;
        this.persistedStateKey = key;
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

    private currentKey(): string {
        if (!this.persistedStateKey) {
            throw new Error(
                "CoreFilterStore.bindHostState() must be called before reading persisted state.",
            );
        }
        return this.persistedStateKey();
    }
}
