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
import type { Employee } from "@core-demo-service/core-demo-service";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { gridStateKey, initialGridStateFromSnapshot } from "@widget-kit/grid";
import {
    GRID_DEMO_HR_COLUMN_IDS,
    GRID_DEMO_HR_GRID_ID,
} from "../constants/grid-demo-hr.constants";
import { gridDemoErrorMessage } from "../utils/grid-demo-error.utils";

@Injectable()
export class GridDemoHrStore {
    private readonly service = inject(CoreDemoService);
    private readonly widgetStateService = inject(WidgetStateService);
    private hostInputs: Signal<WidgetHostInputs> | undefined;
    private readonly simulateFailureState = signal(false, {
        debugName: "gridDemoHrStore.simulateFailure",
    });

    readonly simulateFailure = this.simulateFailureState.asReadonly();

    private readonly employeesResource = resource({
        loader: () =>
            firstValueFrom(
                this.service.listEmployees({
                    simulateFailure: untracked(() =>
                        this.simulateFailureState(),
                    ),
                }),
            ),
        debugName: "gridDemoHrStore.employees",
    });

    private readonly baseRows = computed<Employee[]>(
        () => {
            if (this.employeesResource.error()) {
                return [];
            }
            return [...(this.employeesResource.value() ?? [])];
        },
        { debugName: "gridDemoHrStore.baseRows" },
    );

    readonly rows = linkedSignal<Employee[]>(
        () => [...this.baseRows()],
        { debugName: "gridDemoHrStore.rows" },
    );
    readonly loading = this.employeesResource.isLoading;
    readonly error = computed(
        () =>
            gridDemoErrorMessage(
                this.employeesResource.error(),
                "Employees could not be loaded.",
            ),
        { debugName: "gridDemoHrStore.error" },
    );

    readonly gridKey = computed(
        () => {
            const host = this.requireHost();
            return gridStateKey({
                appId: host.appId,
                workspaceId: host.workspaceId,
                widgetId: host.widgetId,
                gridId: GRID_DEMO_HR_GRID_ID,
            });
        },
        { debugName: "gridDemoHrStore.gridKey" },
    );

    readonly initialState = computed(
        () =>
            initialGridStateFromSnapshot(
                this.widgetStateService.stateFor(this.gridKey()),
                GRID_DEMO_HR_COLUMN_IDS,
            ),
        { debugName: "gridDemoHrStore.initialState" },
    );

    connectHost(host: Signal<WidgetHostInputs>): void {
        this.hostInputs = host;
    }

    setSimulateFailure(value: boolean): void {
        if (this.simulateFailureState() === value) {
            return;
        }
        this.simulateFailureState.set(value);
        this.employeesResource.reload();
    }

    retry(): void {
        this.employeesResource.reload();
    }

    updateEmployee(
        employeeId: number,
        field: string,
        value: unknown,
    ): void {
        this.rows.update((rows) =>
            rows.map((employee) =>
                employee.employeeId === employeeId
                    ? ({ ...employee, [field]: value } as Employee)
                    : employee,
            ),
        );
    }

    private requireHost(): WidgetHostInputs {
        if (!this.hostInputs) {
            throw new Error(
                "GridDemoHrStore.connectHost() must be called before reading placement state.",
            );
        }
        return this.hostInputs();
    }
}
