import {
    Component,
    DestroyRef,
    computed,
    effect,
    inject,
    input,
    signal,
} from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type {
    GridApi,
    GridReadyEvent,
    SideBarDef,
    StateUpdatedEvent,
} from "ag-grid-community";
import { DsButton, DsDesignSystemService, DsEmptyState } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { PerformanceRow } from "@core-demo-service/core-demo-service";
import { WidgetStateService } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import {
    DsMediaQueryService,
} from "@design-system/ui";
import { dsBreakpointDownQuery } from "@design-system/tokens";
import type { WkChartOptions } from "@widget-kit/chart";
import { dsGridLocaleText, dsGridTheme, type GridActionContext } from "@widget-kit/grid";
import { GridDemoChartPanel } from "../grid-demo-chart-panel/grid-demo-chart-panel";
import {
    GRID_DEMO_PERFORMANCE_DEFAULT_COL_DEF,
    GRID_DEMO_PERFORMANCE_DESKTOP_SIZES,
    GRID_DEMO_PERFORMANCE_MODULES,
    GRID_DEMO_PERFORMANCE_MOBILE_SIZES,
    type GridDemoPerformanceSizeOption,
} from "../../constants/grid-demo-performance.constants";
import { createGridDemoOverlaySelector } from "../../constants/grid-demo.shared.constants";
import { GridDemoPerformanceStore } from "../../state/grid-demo-performance.store";
import { GridDemoSimpleSession } from "../../state/grid-demo-simple-session";
import {
    buildPerformanceColumnDefs,
    createPerformanceChartOptions,
    GRID_DEMO_PERFORMANCE_DATA_TYPE_DEFINITIONS,
    GRID_DEMO_PERFORMANCE_SIDE_BAR,
    performanceSizeLabel,
} from "../../utils/grid-demo-performance.utils";

@Component({
    selector: "app-grid-demo-performance-grid",
    imports: [
        AgGridAngular,
        DsButton,
        DsEmptyState,
        DsInput,
        DsSelect,
        GridDemoChartPanel,
    ],
    providers: [GridDemoPerformanceStore],
    templateUrl: "./grid-demo-performance-grid.html",
    styleUrl: "./grid-demo-performance-grid.scss",
})
export class GridDemoPerformanceGrid {
    readonly host = input.required<WidgetHostInputs>();
    readonly simulateFailure = input(false);

    protected readonly store = inject(GridDemoPerformanceStore);
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly widgetState = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly isSmall = this.mediaQueries.matches(
        dsBreakpointDownQuery("md"),
    );
    private readonly session = new GridDemoSimpleSession<PerformanceRow>(
        () => this.store.gridKey(),
        this.widgetState,
    );
    private gridApi: GridApi<PerformanceRow> | undefined;

    protected readonly gridTheme = dsGridTheme;
    protected readonly modules = [...GRID_DEMO_PERFORMANCE_MODULES];
    protected readonly defaultColDef = GRID_DEMO_PERFORMANCE_DEFAULT_COL_DEF;
    protected readonly dataTypeDefinitions =
        GRID_DEMO_PERFORMANCE_DATA_TYPE_DEFINITIONS;
    protected readonly getRowId = (params: {
        readonly data: PerformanceRow;
    }): string => params.data.id;
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly overlayComponentSelector =
        createGridDemoOverlaySelector<PerformanceRow>();
    protected readonly gridContext: GridActionContext<PerformanceRow> = {};
    protected readonly quickFilter = signal("", {
        debugName: "gridDemoPerformanceGrid.quickFilter",
    });
    protected readonly chartOpen = signal(false, {
        debugName: "gridDemoPerformanceGrid.chartOpen",
    });
    private readonly chartRows = signal<readonly PerformanceRow[]>([], {
        debugName: "gridDemoPerformanceGrid.chartRows",
    });

    protected readonly sizeOptions = computed<
        readonly GridDemoPerformanceSizeOption[]
    >(
        () =>
            this.isSmall()
                ? GRID_DEMO_PERFORMANCE_MOBILE_SIZES
                : GRID_DEMO_PERFORMANCE_DESKTOP_SIZES,
        { debugName: "gridDemoPerformanceGrid.sizeOptions" },
    );
    protected readonly selectedSize = computed<GridDemoPerformanceSizeOption>(
        () =>
            this.sizeOptions().find(
                (option) => option.value === this.store.dataSize(),
            ) ?? this.sizeOptions()[0],
        { debugName: "gridDemoPerformanceGrid.selectedSize" },
    );
    protected readonly sizeHint = computed(() =>
        performanceSizeLabel(this.selectedSize().rowCount),
    );
    protected readonly columnDefs = computed(() =>
        buildPerformanceColumnDefs(this.store.query().columnCount),
    );
    protected readonly sideBar = computed<SideBarDef>(() => ({
        ...GRID_DEMO_PERFORMANCE_SIDE_BAR,
        hiddenByDefault: this.isSmall(),
    }));
    protected readonly rowGroupPanelShow = computed<"always" | undefined>(() =>
        this.isSmall() ? undefined : "always",
    );
    protected readonly pivotPanelShow = computed<"always" | "never">(() =>
        this.isSmall() ? "never" : "always",
    );
    protected readonly statusBar = {
        statusPanels: [
            {
                statusPanel: "agTotalAndFilteredRowCountComponent",
                align: "left",
            },
            { statusPanel: "agSelectedRowCountComponent", align: "left" },
            { statusPanel: "agAggregationComponent", align: "right" },
        ],
    };
    protected readonly chartOptions = computed<WkChartOptions>(() =>
        createPerformanceChartOptions(this.chartRows()),
    );

    constructor() {
        this.store.connectHost(this.host);
        this.destroyRef.onDestroy(() => this.session.dispose());
        effect(
            () => {
                const density = this.designSystem.density();
                void density;
                this.session.refreshForDensity();
            },
            { debugName: "gridDemoPerformanceGrid.densitySync" },
        );
        effect(
            () => {
                this.store.setSimulateFailure(this.simulateFailure());
            },
            { debugName: "gridDemoPerformanceGrid.simulateFailureSync" },
        );
        effect(
            () => {
                const options = this.sizeOptions();
                const current = this.store.dataSize();
                if (!options.some((option) => option.value === current)) {
                    this.store.setDataSize(options[1] ?? options[0]);
                }
            },
            { debugName: "gridDemoPerformanceGrid.mobileSizeSync" },
        );
    }

    protected onGridReady(event: GridReadyEvent<PerformanceRow>): void {
        this.gridApi = event.api;
        this.session.onGridReady(event);
    }

    protected onStateUpdated(event: StateUpdatedEvent<PerformanceRow>): void {
        this.session.onStateUpdated(event);
    }

    protected onSizeChange(value: unknown): void {
        if (typeof value !== "string") {
            return;
        }
        const option = this.sizeOptions().find(
            (candidate) => candidate.value === value,
        );
        if (option) {
            this.store.setDataSize(option);
        }
    }

    protected setQuickFilter(value: string): void {
        this.quickFilter.set(value);
    }

    protected toggleChart(): void {
        if (this.chartOpen()) {
            this.chartOpen.set(false);
            return;
        }
        const selected = this.gridApi?.getSelectedRows() ?? [];
        const rows =
            selected.length > 0 ? selected : this.store.rows().slice(0, 10);
        this.chartRows.set(rows);
        this.chartOpen.set(true);
    }

    protected closeChart(): void {
        this.chartOpen.set(false);
    }
}
