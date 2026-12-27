import {
    Component,
    DestroyRef,
    ElementRef,
    computed,
    effect,
    inject,
    input,
    linkedSignal,
    output,
    signal,
    untracked,
    viewChild,
} from "@angular/core";
import {
    Gridster,
    GridsterItem,
    type GridsterConfig,
    type GridsterItemConfig,
} from "angular-gridster2";
import type { WorkspaceLayoutMode } from "../../../models/workbench.model";
import type {
    WorkspaceGridLayoutChange,
    WorkspaceGridWidgetAction,
    WorkspaceGridWidgetFrameAction,
    WorkspaceWidgetView,
} from "../workspace-grid.model";
import { WorkspaceWidgetSlot } from "../workspace-widget-slot/workspace-widget-slot";
import {
    buildGridsterEntries,
    type GridsterWidgetEntry,
} from "./gridster-entries";
import { createGridsterOptions } from "./gridster-options";

interface GridsterLayoutEvent {
    readonly item: GridsterItemConfig;
}

@Component({
    selector: "app-workspace-grid-canvas",
    imports: [Gridster, GridsterItem, WorkspaceWidgetSlot],
    templateUrl: "./workspace-grid-canvas.html",
    styleUrl: "./workspace-grid-canvas.scss",
})
export class WorkspaceGridCanvas {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly destroyRef = inject(DestroyRef);
    private readonly gridster = viewChild(Gridster);
    private readonly gridHeight = signal(0, {
        debugName: "workspaceGridCanvas.gridHeight",
    });

    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly active = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly layoutMode = input<WorkspaceLayoutMode>("fit");
    readonly canManageWidgets = input<boolean>(false);
    readonly views = input.required<readonly WorkspaceWidgetView[]>();

    readonly layoutChange = output<WorkspaceGridLayoutChange>();
    readonly widgetAction = output<WorkspaceGridWidgetAction>();
    readonly frameAction = output<WorkspaceGridWidgetFrameAction>();

    protected readonly entries = linkedSignal<
        {
            readonly views: readonly WorkspaceWidgetView[];
            readonly canManageWidgets: boolean;
        },
        readonly GridsterWidgetEntry[]
    >({
        source: () => ({
            views: this.views(),
            canManageWidgets: this.canManageWidgets(),
        }),
        computation: ({ views, canManageWidgets }, previous) =>
            buildGridsterEntries(views, canManageWidgets, previous?.value),
        debugName: "workspaceGridCanvas.entries",
    });
    protected readonly options = computed<GridsterConfig>(
        () => createGridsterOptions(this.gridHeight(), this.layoutMode()),
        { debugName: "workspaceGridCanvas.options" },
    );

    constructor() {
        let resizeFrame: number | null = null;
        const scheduleResize = (): void => {
            if (resizeFrame !== null) {
                return;
            }
            resizeFrame = requestAnimationFrame(() => {
                resizeFrame = null;
                this.resizeGrid();
            });
        };
        effect(
            () => {
                if (!this.active()) {
                    return;
                }
                this.gridster();
                untracked(scheduleResize);
            },
            { debugName: "workspaceGridCanvas.resizeOnActivate" },
        );
        const resizeObserver =
            typeof ResizeObserver === "undefined"
                ? null
                : new ResizeObserver(scheduleResize);
        resizeObserver?.observe(this.host.nativeElement);
        this.destroyRef.onDestroy(() => {
            resizeObserver?.disconnect();
            if (resizeFrame !== null) {
                cancelAnimationFrame(resizeFrame);
            }
        });
    }

    protected onItemLayoutChange(event: GridsterLayoutEvent): void {
        if (!this.canManageWidgets()) {
            return;
        }
        const widgetId = event.item["id"];
        if (typeof widgetId !== "string") {
            return;
        }
        const entry = this.entries().find(
            (candidate) => candidate.widget.metadata.uuid === widgetId,
        );
        if (entry?.collapsed) {
            return;
        }
        this.layoutChange.emit({
            widgetId,
            layout: {
                x: event.item.x,
                y: event.item.y,
                cols: event.item.cols,
                rows: event.item.rows,
            },
        });
    }

    private resizeGrid(): void {
        if (!this.active()) {
            return;
        }
        const host = this.host.nativeElement;
        if (host.clientWidth === 0 || host.clientHeight === 0) {
            return;
        }
        const gridster = this.gridster();
        if (!gridster) {
            return;
        }
        const height = host.clientHeight;
        if (height !== this.gridHeight()) {
            this.gridHeight.set(height);
            return;
        }
        gridster.api.resize();
    }
}
