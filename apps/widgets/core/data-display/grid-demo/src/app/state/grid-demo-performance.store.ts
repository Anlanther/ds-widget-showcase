import {
    Injectable,
    computed,
    inject,
    linkedSignal,
    resource,
    signal,
    untracked,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { firstValueFrom } from "rxjs";
import type {
    PerformanceQuery,
    PerformanceRow,
} from "@core-demo-service/core-demo-service";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { gridStateKey, initialGridStateFromSnapshot } from "@widget-kit/grid";
import {
    GRID_DEMO_PERFORMANCE_DEFAULT_SIZE,
    GRID_DEMO_PERFORMANCE_GRID_ID,
    type GridDemoPerformanceSizeOption,
} from "../constants/grid-demo-performance.constants";
import {
    performanceColumnIds,
} from "../utils/grid-demo-performance.utils";
import { gridDemoErrorMessage } from "../utils/grid-demo-error.utils";

@Injectable()
export class GridDemoPerformanceStore {
    private readonly service = inject(CoreDemoService);
    private readonly widgetStateService = inject(WidgetStateService);
    private hostInputs: Signal<WidgetHostInputs> | undefined;

    private readonly simulateFailureState = signal(false, {
        debugName: "gridDemoPerformanceStore.simulateFailure",
    });
    private readonly dataSizeState = signal(GRID_DEMO_PERFORMANCE_DEFAULT_SIZE, {
        debugName: "gridDemoPerformanceStore.dataSize",
    });

    readonly simulateFailure = this.simulateFailureState.asReadonly();
    readonly dataSize = this.dataSizeState.asReadonly();

    readonly query = computed<PerformanceQuery>(() => {
        const [rowCount, columnCount] = this.dataSizeState()
            .split("x")
            .map((value) => Number.parseInt(value, 10));
        return {
            rowCount: Number.isFinite(rowCount) ? rowCount : 1000,
            columnCount: Number.isFinite(columnCount) ? columnCount : 22,
        };
    });

    private readonly rowsResource = resource({
        loader: () =>
            firstValueFrom(
                this.service.listPerformanceRows(
                    untracked(() => this.query()),
                    {
                        simulateFailure: untracked(() =>
                            this.simulateFailureState(),
                        ),
                    },
                ),
            ),
        debugName: "gridDemoPerformanceStore.rows",
    });

    private readonly baseRows = computed<PerformanceRow[]>(
        () => {
            if (this.rowsResource.error()) {
                return [];
            }
            return [...(this.rowsResource.value() ?? [])];
        },
        { debugName: "gridDemoPerformanceStore.baseRows" },
    );

    readonly rows = linkedSignal<PerformanceRow[]>(
        () => [...this.baseRows()],
        { debugName: "gridDemoPerformanceStore.rows" },
    );
    readonly loading = this.rowsResource.isLoading;
    readonly error = computed(
        () =>
            gridDemoErrorMessage(
                this.rowsResource.error(),
                "Performance rows could not be loaded.",
            ),
        { debugName: "gridDemoPerformanceStore.error" },
    );

    readonly gridKey = computed(
        () => {
            const host = this.requireHost();
            return gridStateKey({
                appId: host.appId,
                workspaceId: host.workspaceId,
                widgetId: host.widgetId,
                gridId: GRID_DEMO_PERFORMANCE_GRID_ID,
            });
        },
        { debugName: "gridDemoPerformanceStore.gridKey" },
    );

    readonly initialState = computed(
        () =>
            initialGridStateFromSnapshot(
                this.widgetStateService.stateFor(this.gridKey()),
                performanceColumnIds(this.query().columnCount),
            ),
        { debugName: "gridDemoPerformanceStore.initialState" },
    );

    connectHost(host: Signal<WidgetHostInputs>): void {
        this.hostInputs = host;
    }

    setSimulateFailure(value: boolean): void {
        if (this.simulateFailureState() === value) {
            return;
        }
        this.simulateFailureState.set(value);
        this.rowsResource.reload();
    }

    setDataSize(option: GridDemoPerformanceSizeOption): void {
        if (this.dataSizeState() === option.value) {
            return;
        }
        this.rows.set([]);
        this.dataSizeState.set(option.value);
        this.rowsResource.reload();
    }

    retry(): void {
        this.rowsResource.reload();
    }

    private requireHost(): WidgetHostInputs {
        if (!this.hostInputs) {
            throw new Error(
                "GridDemoPerformanceStore.connectHost() must be called before reading placement state.",
            );
        }
        return this.hostInputs();
    }
}
