import { Injectable, computed, inject, resource } from "@angular/core";
import { firstValueFrom, forkJoin } from "rxjs";
import { InstrumentService } from "@instrument-service/instrument-service";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import {
    PersistedWidgetState,
    WidgetStateService,
} from "@shared-state/shared-state";
import {
    CHART_DEMO_DEFAULT_STATE,
    CHART_DEMO_MODES,
    CHART_DEMO_STATE_SCHEMA_VERSION,
} from "../constants/chart-demo.constants";
import type {
    ChartDemoData,
    ChartDemoMode,
    ChartDemoState,
} from "../models/chart-demo.model";

function parseChartDemoState(
    value: unknown,
    schemaVersion: number,
): ChartDemoState | undefined {
    if (schemaVersion !== CHART_DEMO_STATE_SCHEMA_VERSION) {
        return undefined;
    }
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    const mode = (value as Record<string, unknown>)["mode"];
    if (
        typeof mode !== "string" ||
        !CHART_DEMO_MODES.includes(mode as ChartDemoMode)
    ) {
        return undefined;
    }
    return { mode: mode as ChartDemoMode };
}

@Injectable()
export class ChartDemoStore {
    private readonly orders = inject(CoreDemoService);
    private readonly instruments = inject(InstrumentService);
    private readonly widgetState = inject(WidgetStateService);
    private persistedStateKey: (() => string) | undefined;

    private readonly persisted = new PersistedWidgetState<ChartDemoState>({
        service: this.widgetState,
        key: () => this.currentKey(),
        schemaVersion: CHART_DEMO_STATE_SCHEMA_VERSION,
        parse: parseChartDemoState,
        fallback: () => CHART_DEMO_DEFAULT_STATE,
        debugName: "chartDemoStore.persisted",
    });

    private readonly dataResource = resource({
        loader: () =>
            firstValueFrom(
                forkJoin({
                    orders: this.orders.listOrders(),
                    quotes: this.instruments.listQuotes(),
                    activity: this.orders.listOrderActivity(),
                }),
            ),
        debugName: "chartDemoStore.data",
    });

    readonly mode = computed(() => this.persisted.state().mode, {
        debugName: "chartDemoStore.mode",
    });
    readonly data = computed<ChartDemoData>(
        () => {
            if (this.dataResource.error()) {
                return { orders: [], quotes: [], activity: [] };
            }
            return (
                this.dataResource.value() ?? {
                    orders: [],
                    quotes: [],
                    activity: [],
                }
            );
        },
        { debugName: "chartDemoStore.data" },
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
        { debugName: "chartDemoStore.error" },
    );

    bindKey(key: () => string): void {
        this.persistedStateKey = key;
    }

    setMode(mode: ChartDemoMode): void {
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
                "ChartDemoStore.bindKey() must be called before reading persisted state.",
            );
        }
        return this.persistedStateKey();
    }
}
