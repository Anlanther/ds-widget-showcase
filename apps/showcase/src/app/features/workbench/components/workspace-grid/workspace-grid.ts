import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    output,
} from "@angular/core";
import {
    CompactType,
    DisplayGrid,
    Gridster,
    GridsterItem,
    type GridsterConfig,
    type GridsterItemConfig,
    GridType,
} from "angular-gridster2";
import { DsBadge, DsIcon, DsIconButton } from "@design-system/ui";
import type { WidgetAction } from "@shared-state/shared-state";
import {
    WIDGET_GRID_COLUMNS,
    WIDGET_GRID_FIXED_ROW_HEIGHT,
    WIDGET_GRID_MARGIN,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_GRID_MIN_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
} from "../../constants/widget-grid.constants";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { WorkbenchStore } from "../../state/workbench.store";
import { RemoteWidget } from "../remote-widget/remote-widget";

interface GridsterWidgetEntry {
    readonly widget: WorkspaceWidget;
    readonly item: GridsterItemConfig;
}

interface GridsterLayoutEvent {
    readonly item: GridsterItemConfig;
}

@Component({
    selector: "app-workspace-grid",
    imports: [
        Gridster,
        GridsterItem,
        RemoteWidget,
        DsBadge,
        DsIcon,
        DsIconButton,
    ],
    templateUrl: "./workspace-grid.html",
    styleUrl: "./workspace-grid.scss",
})
export class WorkspaceGrid {
    private readonly store = inject(WorkbenchStore);

    readonly workspaceId = input.required<string>();
    readonly loading = input<boolean>(false);
    readonly editWidget = output<WorkspaceWidget>();
    readonly removeWidget = output<WorkspaceWidget>();
    readonly widgetAction = output<WidgetAction>();

    protected readonly widgets = this.store.selectWorkspaceWidgets(
        this.workspaceId,
    );
    protected readonly entries = linkedSignal<
        readonly WorkspaceWidget[],
        readonly GridsterWidgetEntry[]
    >({
        source: this.widgets,
        computation: (widgets, previous) => {
            const previousEntries = new Map<string, GridsterWidgetEntry>();
            for (const entry of previous?.value ?? []) {
                previousEntries.set(entry.widget.metadata.uuid, entry);
            }
            return widgets.map((widget) => {
                const uuid = widget.metadata.uuid;
                const existing = previousEntries.get(uuid);
                const layout = widget.layout;
                if (
                    existing &&
                    existing.item.x === layout.x &&
                    existing.item.y === layout.y &&
                    existing.item.cols === layout.cols &&
                    existing.item.rows === layout.rows
                ) {
                    return { widget, item: existing.item };
                }
                const item: GridsterItemConfig = {
                    x: layout.x,
                    y: layout.y,
                    cols: layout.cols,
                    rows: layout.rows,
                    id: uuid,
                };
                return { widget, item };
            });
        },
    });
    protected readonly hasWidgets = computed(() => this.entries().length > 0);

    protected readonly gridsterOptions: GridsterConfig = {
        gridType: GridType.VerticalFixed,
        fixedRowHeight: WIDGET_GRID_FIXED_ROW_HEIGHT,
        compactType: CompactType.CompactUp,
        margin: WIDGET_GRID_MARGIN,
        outerMargin: false,
        minCols: WIDGET_GRID_COLUMNS,
        maxCols: WIDGET_GRID_COLUMNS,
        minRows: WIDGET_GRID_MIN_ROWS,
        maxRows: WIDGET_GRID_MAX_ROWS,
        minItemCols: WIDGET_MIN_COLS,
        minItemRows: WIDGET_MIN_ROWS,
        maxItemCols: WIDGET_MAX_COLS,
        maxItemRows: WIDGET_MAX_ROWS,
        draggable: {
            enabled: true,
            ignoreContent: true,
            dragHandleClass: "widget-drag-handle",
        },
        resizable: {
            enabled: true,
            handles: {
                n: false,
                e: true,
                s: true,
                w: false,
                ne: false,
                se: true,
                sw: false,
                nw: false,
            },
        },
        swap: false,
        pushItems: true,
        pushDirections: {
            north: true,
            east: true,
            south: true,
            west: true,
        },
        displayGrid: DisplayGrid.OnDragAndResize,
        scrollToNewItems: true,
        disableWarnings: true,
    };

    protected onItemLayoutChange(event: GridsterLayoutEvent): void {
        const uuid = event.item["id"];
        if (typeof uuid !== "string") {
            return;
        }
        this.store.updateLayout(this.workspaceId(), uuid, {
            x: event.item.x,
            y: event.item.y,
            cols: event.item.cols,
            rows: event.item.rows,
        });
    }
}
