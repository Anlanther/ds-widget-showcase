import { Injectable, computed, inject, resource } from "@angular/core";
import { firstValueFrom, forkJoin } from "rxjs";
import { InstrumentService } from "@instrument-service/instrument-service";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import {
    PersistedWidgetState,
    WidgetStateService,
} from "@shared-state/shared-state";
import {
    CORE_CHART_DEFAULT_STATE,
    CORE_CHART_MODES,
    CORE_CHART_STATE_SCHEMA_VERSION,
} from "../constants/core-chart.constants";
import type {
    CoreChartData,
    CoreChartMode,
    CoreChartState,
} from "../models/core-chart.model";

function parseCoreChartState(
    value: unknown,
    schemaVersion: number,
): CoreChartState | undefined {
    if (schemaVersion !== CORE_CHART_STATE_SCHEMA_VERSION) {
        return undefined;
    }
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    const mode = (value as Record<string, unknown>)["mode"];
    if (
        typeof mode !== "string" ||
        !CORE_CHART_MODES.includes(mode as CoreChartMode)
    ) {
        return undefined;
    }
    return { mode: mode as CoreChartMode };
}

@Injectable()
export class CoreChartStore {
    private readonly orders = inject(CoreDemoService);
    private readonly instruments = inject(InstrumentService);
    private readonly widgetState = inject(WidgetStateService);
    private persistedStateKey: (() => string) | undefined;

    private readonly persisted = new PersistedWidgetState<CoreChartState>({
        service: this.widgetState,
        key: () => this.currentKey(),
        schemaVersion: CORE_CHART_STATE_SCHEMA_VERSION,
        parse: parseCoreChartState,
        fallback: () => CORE_CHART_DEFAULT_STATE,
        debugName: "coreChartStore.persisted",
    });

    private readonly dataResource = resource({
        loader: () =>
            firstValueFrom(
                forkJoin({
                    orders: this.orders.listOrders(),
                    quotes: this.instruments.listQuotes(),
                }),
            ),
        debugName: "coreChartStore.data",
    });

    readonly mode = computed(() => this.persisted.state().mode, {
        debugName: "coreChartStore.mode",
    });
    readonly data = computed<CoreChartData>(
        () => {
            if (this.dataResource.error()) {
                return { orders: [], quotes: [] };
            }
            return this.dataResource.value() ?? { orders: [], quotes: [] };
        },
        { debugName: "coreChartStore.data" },
    );
    readonly loading = this.dataResource.isLoading;
    readonly error = computed(
        () => {
            const error = this.dataResource.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "Chart data could not be loaded.";
        },
        { debugName: "coreChartStore.error" },
    );

    bindKey(key: () => string): void {
        this.persistedStateKey = key;
    }

    setMode(mode: CoreChartMode): void {
        if (this.mode() === mode) {
            return;
        }
        this.persisted.update((state) => ({ ...state, mode }));
    }

    reload(): void {
        this.dataResource.reload();
    }

    private currentKey(): string {
        if (!this.persistedStateKey) {
            throw new Error(
                "CoreChartStore.bindKey() must be called before reading persisted state.",
            );
        }
        return this.persistedStateKey();
    }
}
