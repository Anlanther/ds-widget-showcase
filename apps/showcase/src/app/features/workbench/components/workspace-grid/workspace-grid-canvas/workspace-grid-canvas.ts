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
import type { WidgetMetadata } from "@shared-state/shared-state";
import {
    WIDGET_GRID_COLLAPSED_ROWS,
    WIDGET_GRID_FIXED_ROW_HEIGHT,
    WIDGET_GRID_MARGIN,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_GRID_MIN_ROWS,
    widgetGridCollapsedRowsForPitch,
} from "../../../constants/widget-grid.constants";
import type { WorkspaceLayoutMode } from "../../../models/workbench.model";
import { WidgetPlacementDragStore } from "../../../state/widget-placement-drag/widget-placement-drag.store";
import type { WidgetPlacementDropPreview } from "../../../state/widget-placement-drag/widget-placement-drag.model";
import {
    findNearestAvailableLayout,
    widgetDefaultSize,
} from "../../../state/workbench/widget-layout";
import { WorkbenchStore } from "../../../state/workbench/workbench.store";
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

const MAXIMIZED_STYLE_PROPERTIES = [
    "--wsgrid-maximized-top",
    "--wsgrid-maximized-left",
    "--wsgrid-maximized-width",
    "--wsgrid-maximized-height",
] as const;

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
    private readonly placementDrag = inject(WidgetPlacementDragStore);
    private readonly store = inject(WorkbenchStore);
    private readonly gridHeight = signal(0, {
        debugName: "workspaceGridCanvas.gridHeight",
    });
    private resizeFrame: number | null = null;

    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly active = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly layoutMode = input<WorkspaceLayoutMode>("fit");
    readonly canManageWidgets = input<boolean>(false);
    readonly views = input.required<readonly WorkspaceWidgetView[]>();

    private readonly workspaceWidgets = this.store.selectWorkspaceWidgets(
        this.workspaceId,
    );

    readonly layoutChange = output<WorkspaceGridLayoutChange>();
    readonly widgetAction = output<WorkspaceGridWidgetAction>();
    readonly frameAction = output<WorkspaceGridWidgetFrameAction>();

    protected readonly maximizedWidgetId = signal<string | undefined>(
        undefined,
        {
            debugName: "workspaceGridCanvas.maximizedWidgetId",
        },
    );
    private readonly fitRows = computed(
        () => {
            const contentRows = this.views().reduce(
                (bottom, { widget }) =>
                    Math.max(bottom, widget.layout.y + widget.layout.rows),
                0,
            );
            return Math.min(
                WIDGET_GRID_MAX_ROWS,
                Math.max(WIDGET_GRID_MIN_ROWS, contentRows),
            );
        },
        { debugName: "workspaceGridCanvas.fitRows" },
    );
    private readonly fitRowPitch = computed(
        () => {
            const height = this.gridHeight();
            if (!Number.isFinite(height) || height <= 0) {
                return WIDGET_GRID_FIXED_ROW_HEIGHT + WIDGET_GRID_MARGIN;
            }
            return (height + WIDGET_GRID_MARGIN) / this.fitRows();
        },
        { debugName: "workspaceGridCanvas.fitRowPitch" },
    );
    protected readonly collapsedRows = computed(
        () =>
            this.layoutMode() === "scroll"
                ? WIDGET_GRID_COLLAPSED_ROWS
                : widgetGridCollapsedRowsForPitch(this.fitRowPitch()),
        { debugName: "workspaceGridCanvas.collapsedRows" },
    );
    protected readonly entries = linkedSignal<
        {
            readonly views: readonly WorkspaceWidgetView[];
            readonly canManageWidgets: boolean;
            readonly maximized: boolean;
            readonly collapsedRows: number;
        },
        readonly GridsterWidgetEntry[]
    >({
        source: () => ({
            views: this.views(),
            canManageWidgets: this.canManageWidgets(),
            maximized: this.maximizedWidgetId() !== undefined,
            collapsedRows: this.collapsedRows(),
        }),
        computation: (
            { views, canManageWidgets, maximized, collapsedRows },
            previous,
        ) =>
            buildGridsterEntries(
                views,
                canManageWidgets,
                previous?.value,
                maximized,
                collapsedRows,
            ),
        debugName: "workspaceGridCanvas.entries",
    });
    protected readonly maximizedEntry = computed(
        () => {
            const id = this.maximizedWidgetId();
            if (!id) {
                return undefined;
            }
            return this.entries().find(
                (entry) => entry.widget.metadata.uuid === id,
            );
        },
        { debugName: "workspaceGridCanvas.maximizedEntry" },
    );
    protected readonly hasMaximized = computed(
        () => this.maximizedEntry() !== undefined,
        { debugName: "workspaceGridCanvas.hasMaximized" },
    );
    protected readonly options = computed<GridsterConfig>(
        () => {
            const layoutMode = this.layoutMode();
            return createGridsterOptions(
                layoutMode === "scroll" ? this.gridHeight() : 0,
                layoutMode,
                layoutMode === "scroll" ? WIDGET_GRID_MIN_ROWS : this.fitRows(),
            );
        },
        { debugName: "workspaceGridCanvas.options" },
    );
    protected readonly dropPreview =
        computed<WidgetPlacementDropPreview | null>(
            () => {
                const preview = this.placementDrag.preview();
                return preview &&
                    preview.workspaceId === this.workspaceId() &&
                    preview.kind === "grid"
                    ? preview
                    : null;
            },
            { debugName: "workspaceGridCanvas.dropPreview" },
        );
    private readonly scheduleResize = (): void => {
        if (this.resizeFrame !== null) {
            return;
        }
        this.resizeFrame = requestAnimationFrame(() => {
            this.resizeFrame = null;
            this.resizeGrid();
        });
    };

    constructor() {
        effect(
            () => {
                if (!this.active()) {
                    return;
                }
                this.gridster();
                untracked(this.scheduleResize);
            },
            { debugName: "workspaceGridCanvas.resizeOnActivate" },
        );
        effect(
            (onCleanup) => {
                if (!this.active() || !this.canManageWidgets()) {
                    return;
                }
                const target = {
                    workspaceId: this.workspaceId(),
                    resolveDrop: (
                        clientX: number,
                        clientY: number,
                        definition: WidgetMetadata,
                    ) => this.resolveDrop(clientX, clientY, definition),
                };
                onCleanup(this.placementDrag.registerTarget(target));
            },
            { debugName: "workspaceGridCanvas.dropTarget" },
        );
        effect(
            () => {
                const id = this.maximizedWidgetId();
                if (!id) {
                    return;
                }
                const exists = this.entries().some(
                    (entry) => entry.widget.metadata.uuid === id,
                );
                if (exists) {
                    return;
                }
                this.maximizedWidgetId.set(undefined);
                this.clearMaximizedBounds();
            },
            { debugName: "workspaceGridCanvas.clearRemovedMaximized" },
        );
        const resizeObserver =
            typeof ResizeObserver === "undefined"
                ? null
                : new ResizeObserver(this.scheduleResize);
        resizeObserver?.observe(this.host.nativeElement);
        this.destroyRef.onDestroy(() => {
            resizeObserver?.disconnect();
            if (this.resizeFrame !== null) {
                cancelAnimationFrame(this.resizeFrame);
                this.resizeFrame = null;
            }
        });
    }

    protected isMaximized(entry: GridsterWidgetEntry): boolean {
        return (
            this.maximizedEntry()?.widget.metadata.uuid ===
            entry.widget.metadata.uuid
        );
    }

    protected isObscured(entry: GridsterWidgetEntry): boolean {
        return this.hasMaximized() && !this.isMaximized(entry);
    }

    protected onToggleMaximize(entry: GridsterWidgetEntry): void {
        const widgetId = entry.widget.metadata.uuid;
        const next =
            this.maximizedWidgetId() === widgetId ? undefined : widgetId;
        this.maximizedWidgetId.set(next);
        if (next) {
            this.updateMaximizedBounds();
        } else {
            this.clearMaximizedBounds();
        }
        this.scheduleResize();
    }

    protected onItemLayoutChange(event: GridsterLayoutEvent): void {
        if (!this.canManageWidgets() || this.hasMaximized()) {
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

    private resolveDrop(
        clientX: number,
        clientY: number,
        definition: WidgetMetadata,
    ): WidgetPlacementDropPreview | null {
        const gridster = this.gridster();
        if (
            !gridster ||
            gridster.curColWidth <= 0 ||
            gridster.curRowHeight <= 0
        ) {
            return null;
        }
        const rect = gridster.el.getBoundingClientRect();
        if (
            clientX < rect.left ||
            clientX > rect.right ||
            clientY < rect.top ||
            clientY > rect.bottom
        ) {
            return null;
        }
        const x = gridster.pixelsToPositionX(
            clientX - rect.left + gridster.el.scrollLeft,
            Math.floor,
            true,
        );
        const y = gridster.pixelsToPositionY(
            clientY - rect.top + gridster.el.scrollTop,
            Math.floor,
            true,
        );
        const layout = findNearestAvailableLayout(
            this.workspaceWidgets().map((widget) => widget.layout),
            widgetDefaultSize(definition),
            { x, y },
        );
        return {
            workspaceId: this.workspaceId(),
            kind: "grid",
            layout,
            bounds: {
                left: layout.x * gridster.curColWidth,
                top: layout.y * gridster.curRowHeight,
                width: layout.cols * gridster.curColWidth - WIDGET_GRID_MARGIN,
                height:
                    layout.rows * gridster.curRowHeight - WIDGET_GRID_MARGIN,
            },
        };
    }

    private updateMaximizedBounds(): void {
        const host = this.host.nativeElement;
        if (!this.hasMaximized()) {
            this.clearMaximizedBounds();
            return;
        }
        const rect = host.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }
        host.style.setProperty("--wsgrid-maximized-top", `${rect.top}px`);
        host.style.setProperty("--wsgrid-maximized-left", `${rect.left}px`);
        host.style.setProperty("--wsgrid-maximized-width", `${rect.width}px`);
        host.style.setProperty("--wsgrid-maximized-height", `${rect.height}px`);
    }

    private clearMaximizedBounds(): void {
        const host = this.host.nativeElement;
        for (const property of MAXIMIZED_STYLE_PROPERTIES) {
            host.style.removeProperty(property);
        }
    }

    private resizeGrid(): void {
        if (!this.active()) {
            return;
        }
        const host = this.host.nativeElement;
        if (host.clientWidth === 0 || host.clientHeight === 0) {
            return;
        }
        if (this.hasMaximized()) {
            this.updateMaximizedBounds();
        }
        const gridster = this.gridster();
        if (!gridster) {
            return;
        }
        const height = host.clientHeight;
        if (height !== this.gridHeight()) {
            this.gridHeight.set(height);
        }
        gridster.api.resize();
    }
}
