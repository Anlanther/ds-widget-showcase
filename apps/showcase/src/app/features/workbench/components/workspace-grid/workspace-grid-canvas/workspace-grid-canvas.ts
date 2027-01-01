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
import { WIDGET_GRID_MIN_ROWS } from "../../../constants/widget-grid.constants";
import type { WorkspaceLayoutMode } from "../../../models/workbench.model";
import { WidgetPlacementDragStore } from "../../../state/widget-placement-drag/widget-placement-drag.store";
import type { WidgetPlacementDropPreview } from "../../../state/widget-placement-drag/widget-placement-drag.model";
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
import { resolveGridDrop } from "./gridster-drop";
import {
    gridCollapsedRows,
    gridFitRows,
    gridFitRowPitch,
} from "./gridster-layout";
import { createGridsterOptions } from "./gridster-options";
import { updateMaximizedBounds } from "./maximized-bounds";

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
    private readonly placementDrag = inject(WidgetPlacementDragStore);
    private readonly store = inject(WorkbenchStore);
    private readonly gridHeight = signal(0, {
        debugName: "workspaceGridCanvas.gridHeight",
    });
    private readonly maximizedWidgetId = signal<string | undefined>(undefined, {
        debugName: "workspaceGridCanvas.maximizedWidgetId",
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

    private readonly fitRows = computed(() => gridFitRows(this.views()), {
        debugName: "workspaceGridCanvas.fitRows",
    });
    private readonly fitRowPitch = computed(
        () => gridFitRowPitch(this.gridHeight(), this.fitRows()),
        { debugName: "workspaceGridCanvas.fitRowPitch" },
    );
    private readonly collapsedRows = computed(
        () => gridCollapsedRows(this.layoutMode(), this.fitRowPitch()),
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
    private readonly maximizedEntry = computed(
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
                this.syncMaximizedBounds();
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
        this.syncMaximizedBounds();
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
        if (!gridster) {
            return null;
        }
        return resolveGridDrop({
            gridster,
            workspaceId: this.workspaceId(),
            occupiedLayouts: this.workspaceWidgets().map(
                (widget) => widget.layout,
            ),
            definition,
            clientX,
            clientY,
        });
    }

    private syncMaximizedBounds(): void {
        updateMaximizedBounds(this.host.nativeElement, this.hasMaximized());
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
            this.syncMaximizedBounds();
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
