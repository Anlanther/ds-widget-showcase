import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    linkedSignal,
    resource,
    signal,
    untracked,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { interval } from "rxjs";
import type { Subscription } from "rxjs";
import { firstValueFrom } from "rxjs";
import type { FinancePosition } from "@core-demo-service/core-demo-service";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import {
    gridStateKey,
    initialGridStateFromSnapshot,
} from "@widget-kit/grid";
import {
    GRID_DEMO_FINANCE_COLUMN_IDS,
    GRID_DEMO_FINANCE_GRID_ID,
} from "../constants/grid-demo-finance.constants";
import {
    GRID_DEMO_FINANCE_UPDATE_INTERVAL_MS,
    tickFinancePositions,
} from "../utils/grid-demo-finance.utils";
import { gridDemoErrorMessage } from "../utils/grid-demo-error.utils";

@Injectable()
export class GridDemoFinanceStore {
    private readonly service = inject(CoreDemoService);
    private readonly widgetStateService = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private hostInputs: Signal<WidgetHostInputs> | undefined;
    private readonly liveSubscription: Subscription;

    private readonly simulateFailureState = signal(false, {
        debugName: "gridDemoFinanceStore.simulateFailure",
    });

    readonly simulateFailure = this.simulateFailureState.asReadonly();

    private readonly positionsResource = resource({
        loader: () =>
            firstValueFrom(
                this.service.listFinancePositions({
                    simulateFailure: untracked(() =>
                        this.simulateFailureState(),
                    ),
                }),
            ),
        debugName: "gridDemoFinanceStore.positions",
    });

    private readonly baseRows = computed<FinancePosition[]>(
        () => {
            if (this.positionsResource.error()) {
                return [];
            }
            return [...(this.positionsResource.value() ?? [])];
        },
        { debugName: "gridDemoFinanceStore.baseRows" },
    );

    readonly rows = linkedSignal<FinancePosition[]>(() => [
        ...this.baseRows(),
    ], {
        debugName: "gridDemoFinanceStore.rows",
    });
    readonly loading = this.positionsResource.isLoading;
    readonly error = computed(
        () =>
            gridDemoErrorMessage(
                this.positionsResource.error(),
                "Finance positions could not be loaded.",
            ),
        { debugName: "gridDemoFinanceStore.error" },
    );

    readonly gridKey = computed(
        () => {
            const host = this.requireHost();
            return gridStateKey({
                appId: host.appId,
                workspaceId: host.workspaceId,
                widgetId: host.widgetId,
                gridId: GRID_DEMO_FINANCE_GRID_ID,
            });
        },
        { debugName: "gridDemoFinanceStore.gridKey" },
    );

    readonly initialState = computed(
        () =>
            initialGridStateFromSnapshot(
                this.widgetStateService.stateFor(this.gridKey()),
                GRID_DEMO_FINANCE_COLUMN_IDS,
            ),
        { debugName: "gridDemoFinanceStore.initialState" },
    );

    constructor() {
        this.liveSubscription = interval(
            GRID_DEMO_FINANCE_UPDATE_INTERVAL_MS,
        ).subscribe(() => {
            if (this.loading()) {
                return;
            }
            this.rows.update((rows) => tickFinancePositions(rows));
        });
        this.destroyRef.onDestroy(() => this.liveSubscription.unsubscribe());
    }

    connectHost(host: Signal<WidgetHostInputs>): void {
        this.hostInputs = host;
    }

    setSimulateFailure(value: boolean): void {
        if (this.simulateFailureState() === value) {
            return;
        }
        this.simulateFailureState.set(value);
        this.positionsResource.reload();
    }

    retry(): void {
        this.positionsResource.reload();
    }

    private requireHost(): WidgetHostInputs {
        if (!this.hostInputs) {
            throw new Error(
                "GridDemoFinanceStore.connectHost() must be called before reading placement state.",
            );
        }
        return this.hostInputs();
    }
}
