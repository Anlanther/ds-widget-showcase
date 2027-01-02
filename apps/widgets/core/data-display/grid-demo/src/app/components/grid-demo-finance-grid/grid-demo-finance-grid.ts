import { Component, DestroyRef, computed, effect, inject, input, signal } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type { GridReadyEvent, StateUpdatedEvent } from "ag-grid-community";
import { DsButton, DsDesignSystemService, DsEmptyState } from "@design-system/ui";
import type { FinancePosition } from "@core-demo-service/core-demo-service";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetStateService } from "@shared-state/shared-state";
import {
    dsGridLocaleText,
    dsGridTheme,
    type GridActionContext,
} from "@widget-kit/grid";
import type { WkChartOptions } from "@widget-kit/chart";
import { GridDemoChartPanel } from "../grid-demo-chart-panel/grid-demo-chart-panel";
import {
    GRID_DEMO_FINANCE_COLUMN_DEFS,
    GRID_DEMO_FINANCE_DEFAULT_COL_DEF,
    GRID_DEMO_FINANCE_GET_ROW_ID,
    GRID_DEMO_FINANCE_MODULES,
    GRID_DEMO_FINANCE_STATUS_BAR,
} from "../../constants/grid-demo-finance.constants";
import { createGridDemoOverlaySelector } from "../../constants/grid-demo.shared.constants";
import { GridDemoFinanceStore } from "../../state/grid-demo-finance.store";
import { GridDemoSimpleSession } from "../../state/grid-demo-simple-session";
import { createFinanceChartOptions } from "../../utils/grid-demo-finance.utils";

@Component({
    selector: "app-grid-demo-finance-grid",
    imports: [AgGridAngular, DsButton, DsEmptyState, GridDemoChartPanel],
    providers: [GridDemoFinanceStore],
    templateUrl: "./grid-demo-finance-grid.html",
    styleUrl: "./grid-demo-finance-grid.scss",
})
export class GridDemoFinanceGrid {
    readonly host = input.required<WidgetHostInputs>();
    readonly simulateFailure = input(false);

    protected readonly store = inject(GridDemoFinanceStore);
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly widgetState = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly session = new GridDemoSimpleSession<FinancePosition>(
        () => this.store.gridKey(),
        this.widgetState,
    );

    protected readonly gridTheme = dsGridTheme;
    protected readonly columnDefs = GRID_DEMO_FINANCE_COLUMN_DEFS;
    protected readonly defaultColDef = GRID_DEMO_FINANCE_DEFAULT_COL_DEF;
    protected readonly getRowId = GRID_DEMO_FINANCE_GET_ROW_ID;
    protected readonly modules = [...GRID_DEMO_FINANCE_MODULES];
    protected readonly overlayComponentSelector =
        createGridDemoOverlaySelector<FinancePosition>();
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly statusBar = GRID_DEMO_FINANCE_STATUS_BAR;
    protected readonly chartOpen = signal(false, {
        debugName: "gridDemoFinanceGrid.chartOpen",
    });
    protected readonly chartOptions = computed<WkChartOptions>(
        () => createFinanceChartOptions(this.store.rows()),
        { debugName: "gridDemoFinanceGrid.chartOptions" },
    );
    protected readonly gridContext: GridActionContext<FinancePosition> = {};

    constructor() {
        this.store.connectHost(this.host);
        this.destroyRef.onDestroy(() => this.session.dispose());
        effect(
            () => {
                const density = this.designSystem.density();
                void density;
                this.session.refreshForDensity();
            },
            { debugName: "gridDemoFinanceGrid.densitySync" },
        );
        effect(
            () => {
                this.store.setSimulateFailure(this.simulateFailure());
            },
            { debugName: "gridDemoFinanceGrid.simulateFailureSync" },
        );
    }

    protected onGridReady(event: GridReadyEvent<FinancePosition>): void {
        this.session.onGridReady(event);
    }

    protected onStateUpdated(event: StateUpdatedEvent<FinancePosition>): void {
        this.session.onStateUpdated(event);
    }

    protected toggleChart(): void {
        this.chartOpen.update((open) => !open);
    }

    protected closeChart(): void {
        this.chartOpen.set(false);
    }
}
