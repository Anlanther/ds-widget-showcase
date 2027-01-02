import { Component, input } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
import type { ColDef, Module, OverlaySelectorFunc } from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelModule,
    EventApiModule,
    QuickFilterModule,
    RenderApiModule,
    TooltipModule,
} from "ag-grid-community";
import type { GridActionContext } from "../../src/lib/cells/action-cell";
import {
    WkGridLoadingOverlay,
    WkGridNoMatchingRowsOverlay,
    WkGridNoRowsOverlay,
} from "../../src/lib/cells/grid-overlays";
import { WkGridTooltip } from "../../src/lib/cells/grid-tooltip";
import { enableGridDevValidations } from "../../src/lib/dev/grid-dev-validations";
import { dsGridTheme } from "../../src/lib/theming/ds-grid-theme";

export type GridStoryRow = Record<string, unknown>;

@Component({
    selector: "sb-grid-story-harness",
    imports: [AgGridAngular],
    template: `
        <div class="grid-story-harness" [style.height]="height()">
            <ag-grid-angular
                class="grid-story-harness__grid"
                [modules]="modules"
                [theme]="theme"
                [columnDefs]="columnDefs()"
                [rowData]="rowData()"
                [defaultColDef]="defaultColDef"
                [loading]="loading()"
                [quickFilterText]="quickFilterText()"
                [context]="context()"
                [overlayComponentSelector]="overlayComponentSelector"
                [tooltipShowDelay]="tooltipShowDelay()"
            />
        </div>
    `,
    styles: `
        :host {
            display: block;
            min-width: 0;
        }

        .grid-story-harness {
            width: 100%;
        }

        .grid-story-harness__grid {
            width: 100%;
            height: 100%;
        }
    `,
})
export class GridStoryHarness {
    readonly columnDefs = input.required<ColDef<GridStoryRow>[]>();
    readonly rowData = input<readonly GridStoryRow[]>([]);
    readonly loading = input<boolean>(false);
    readonly quickFilterText = input<string | undefined>(undefined);
    readonly context = input<GridActionContext<GridStoryRow> | undefined>(
        undefined,
    );
    readonly height = input<string>("260px");
    readonly tooltipShowDelay = input<number>(0);

    protected readonly modules: Module[] = [
        ClientSideRowModelModule,
        CellApiModule,
        CellStyleModule,
        EventApiModule,
        QuickFilterModule,
        RenderApiModule,
        TooltipModule,
    ];
    protected readonly theme = dsGridTheme;
    protected readonly defaultColDef: ColDef<GridStoryRow> = {
        resizable: true,
        minWidth: 120,
        tooltipComponent: WkGridTooltip,
    };
    protected readonly overlayComponentSelector: OverlaySelectorFunc<GridStoryRow> =
        (params) => {
            switch (params.overlayType) {
                case "loading":
                    return { component: WkGridLoadingOverlay };
                case "noRows":
                    return { component: WkGridNoRowsOverlay };
                case "noMatchingRows":
                    return { component: WkGridNoMatchingRowsOverlay };
                default:
                    return undefined;
            }
        };

    constructor() {
        enableGridDevValidations();
    }
}
