import {
    Component,
    DestroyRef,
    effect,
    inject,
    input,
} from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type {
    CellValueChangedEvent,
    GridReadyEvent,
    StateUpdatedEvent,
} from "ag-grid-community";
import { DsButton, DsDesignSystemService, DsEmptyState } from "@design-system/ui";
import type { Employee } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { dsGridLocaleText, type GridActionContext } from "@widget-kit/grid";
import {
    GRID_DEMO_HR_AUTO_GROUP_COL_DEF,
    GRID_DEMO_HR_COLUMN_DEFS,
    GRID_DEMO_HR_DEFAULT_COL_DEF,
    GRID_DEMO_HR_GET_DATA_PATH,
    GRID_DEMO_HR_GET_ROW_ID,
    GRID_DEMO_HR_GRID_THEME,
    GRID_DEMO_HR_MODULES,
} from "../../constants/grid-demo-hr.constants";
import { createGridDemoOverlaySelector } from "../../constants/grid-demo.shared.constants";
import { GridDemoHrStore } from "../../state/grid-demo-hr.store";
import { GridDemoSimpleSession } from "../../state/grid-demo-simple-session";

@Component({
    selector: "app-grid-demo-hr-grid",
    imports: [AgGridAngular, DsButton, DsEmptyState],
    providers: [GridDemoHrStore],
    templateUrl: "./grid-demo-hr-grid.html",
    styleUrl: "./grid-demo-hr-grid.scss",
})
export class GridDemoHrGrid {
    readonly host = input.required<WidgetHostInputs>();
    readonly simulateFailure = input(false);

    protected readonly store = inject(GridDemoHrStore);
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly widgetState = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly session = new GridDemoSimpleSession<Employee>(
        () => this.store.gridKey(),
        this.widgetState,
    );

    protected readonly gridTheme = GRID_DEMO_HR_GRID_THEME;
    protected readonly modules = [...GRID_DEMO_HR_MODULES];
    protected readonly columnDefs = GRID_DEMO_HR_COLUMN_DEFS;
    protected readonly defaultColDef = GRID_DEMO_HR_DEFAULT_COL_DEF;
    protected readonly autoGroupColumnDef = GRID_DEMO_HR_AUTO_GROUP_COL_DEF;
    protected readonly getRowId = GRID_DEMO_HR_GET_ROW_ID;
    protected readonly getDataPath = GRID_DEMO_HR_GET_DATA_PATH;
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly overlayComponentSelector =
        createGridDemoOverlaySelector<Employee>();
    protected readonly gridContext: GridActionContext<Employee> = {};

    constructor() {
        this.store.connectHost(this.host);
        this.destroyRef.onDestroy(() => this.session.dispose());
        effect(
            () => {
                const density = this.designSystem.density();
                void density;
                this.session.refreshForDensity();
            },
            { debugName: "gridDemoHrGrid.densitySync" },
        );
        effect(
            () => {
                this.store.setSimulateFailure(this.simulateFailure());
            },
            { debugName: "gridDemoHrGrid.simulateFailureSync" },
        );
    }

    protected onGridReady(event: GridReadyEvent<Employee>): void {
        this.session.onGridReady(event);
    }

    protected onStateUpdated(event: StateUpdatedEvent<Employee>): void {
        this.session.onStateUpdated(event);
    }

    protected onCellValueChanged(event: CellValueChangedEvent<Employee>): void {
        const data = event.data;
        if (!data || Object.is(event.oldValue, event.newValue)) {
            return;
        }
        const field = event.colDef.field ?? event.column?.getColId() ?? "";
        if (!field) {
            return;
        }
        this.store.updateEmployee(data.employeeId, field, event.newValue);
    }
}
