import {
    Injectable,
    computed,
    inject,
    resource,
    signal,
    untracked,
} from "@angular/core";
import type { ColDef, RowSelectionOptions } from "ag-grid-community";
import { firstValueFrom } from "rxjs";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import type {
    CoreDemoGridConfig,
    CoreDemoGridRow,
} from "@core-demo-service/core-demo-service";
import { isCoreDemoConfigGridEndpointUrl } from "@core-demo-service/core-demo-service";
import { CONFIG_GRID_DEFAULT_COL_DEF } from "../constants/config-grid.grid.constants";
import { resolveConfigGridColumnDefs } from "./config-grid-columns";

@Injectable()
export class ConfigGridStore {
    private readonly demoService = inject(CoreDemoService);

    private readonly endpointUrlState = signal<string | null>(null, {
        debugName: "configGridStore.endpointUrl",
    });

    private readonly configResource = resource({
        loader: () => {
            const url = untracked(() => this.endpointUrlState());
            if (!url) {
                return Promise.resolve(null);
            }
            return firstValueFrom(this.demoService.getGridConfig(url));
        },
        debugName: "configGridStore.config",
    });

    readonly endpointUrl = this.endpointUrlState.asReadonly();
    readonly config = computed<CoreDemoGridConfig | null>(
        () => {
            if (this.configResource.error()) {
                return null;
            }
            return this.configResource.value() ?? null;
        },
        { debugName: "configGridStore.config" },
    );
    readonly loading = computed(
        () =>
            this.endpointUrlState() !== null && this.configResource.isLoading(),
        { debugName: "configGridStore.loading" },
    );
    readonly error = computed(
        () => {
            const error = this.configResource.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "The grid config endpoint could not be loaded.";
        },
        { debugName: "configGridStore.error" },
    );
    readonly columnDefs = computed<ColDef<CoreDemoGridRow>[]>(
        () => {
            const config = this.config();
            return config ? resolveConfigGridColumnDefs(config.columnDefs) : [];
        },
        { debugName: "configGridStore.columnDefs" },
    );
    readonly rowData = computed<CoreDemoGridRow[]>(
        () => [...(this.config()?.rowData ?? [])],
        { debugName: "configGridStore.rowData" },
    );
    readonly pagination = computed(
        () => this.config()?.gridOptions?.pagination ?? false,
        { debugName: "configGridStore.pagination" },
    );
    readonly paginationPageSize = computed(
        () => this.config()?.gridOptions?.paginationPageSize ?? 10,
        { debugName: "configGridStore.paginationPageSize" },
    );
    readonly rowSelection = computed<
        RowSelectionOptions<CoreDemoGridRow> | undefined
    >(
        () => {
            const selection = this.config()?.gridOptions?.rowSelection;
            if (!selection) {
                return undefined;
            }
            const checkboxes = selection.checkboxes ?? false;
            const enableClickSelection =
                selection.enableClickSelection ?? false;
            return selection.mode === "multiRow"
                ? {
                      mode: "multiRow",
                      checkboxes,
                      enableClickSelection,
                  }
                : {
                      mode: "singleRow",
                      checkboxes,
                      enableClickSelection,
                  };
        },
        { debugName: "configGridStore.rowSelection" },
    );
    readonly rowHeight = computed(() => this.config()?.gridOptions?.rowHeight, {
        debugName: "configGridStore.rowHeight",
    });
    readonly headerHeight = computed(
        () => this.config()?.gridOptions?.headerHeight,
        { debugName: "configGridStore.headerHeight" },
    );
    readonly quickFilterText = computed(
        () => this.config()?.gridOptions?.quickFilterText ?? "",
        { debugName: "configGridStore.quickFilterText" },
    );
    readonly singleClickEdit = computed(
        () => this.config()?.gridOptions?.singleClickEdit ?? false,
        { debugName: "configGridStore.singleClickEdit" },
    );
    readonly stopEditingWhenCellsLoseFocus = computed(
        () =>
            this.config()?.gridOptions?.stopEditingWhenCellsLoseFocus ?? false,
        { debugName: "configGridStore.stopEditingWhenCellsLoseFocus" },
    );
    readonly animateRows = computed(
        () => this.config()?.gridOptions?.animateRows ?? false,
        { debugName: "configGridStore.animateRows" },
    );
    readonly defaultColDef = computed<ColDef<CoreDemoGridRow>>(
        () => ({
            ...CONFIG_GRID_DEFAULT_COL_DEF,
            ...(this.config()?.gridOptions?.defaultColDef ?? {}),
        }),
        { debugName: "configGridStore.defaultColDef" },
    );
    readonly pinnedTopRowData = computed<CoreDemoGridRow[]>(
        () => [...(this.config()?.gridOptions?.pinnedTopRowData ?? [])],
        { debugName: "configGridStore.pinnedTopRowData" },
    );
    readonly pinnedBottomRowData = computed<CoreDemoGridRow[]>(
        () => [...(this.config()?.gridOptions?.pinnedBottomRowData ?? [])],
        { debugName: "configGridStore.pinnedBottomRowData" },
    );

    loadEndpoint(url: string): boolean {
        if (!isCoreDemoConfigGridEndpointUrl(url)) {
            return false;
        }
        this.endpointUrlState.set(url.trim());
        this.configResource.reload();
        return true;
    }

    reload(): void {
        if (!this.endpointUrlState()) {
            return;
        }
        this.configResource.reload();
    }
}
