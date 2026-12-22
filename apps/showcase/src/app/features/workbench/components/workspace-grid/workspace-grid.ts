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
    CompactType,
    DisplayGrid,
    Gridster,
    GridsterItem,
    type GridsterConfig,
    type GridsterItemConfig,
    GridType,
} from "angular-gridster2";
import { DsEmptyState, DsIconButton } from "@design-system/ui";
import type { WidgetAction } from "@shared-state/shared-state";
import { AccessService } from "../../../../core/state/access.service";
import {
    WIDGET_GRID_COLUMNS,
    WIDGET_GRID_MARGIN,
    WIDGET_GRID_MAX_ROWS,
    WIDGET_MAX_COLS,
    WIDGET_MAX_ROWS,
    WIDGET_MIN_COLS,
    WIDGET_MIN_ROWS,
    widgetGridMinRowsForHeight,
    widgetStackHeightForRows,
} from "../../constants/widget-grid.constants";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { findAvailableLayout } from "../../state/workbench/widget-layout";
import { WorkbenchStore } from "../../state/workbench/workbench.store";
import { RemoteWidget } from "../remote-widget/remote-widget";

interface WorkspaceWidgetView {
    readonly widget: WorkspaceWidget;
    readonly locked: boolean;
    readonly lockReason?: string;
}

interface GridsterWidgetEntry {
    readonly widget: WorkspaceWidget;
    readonly item: GridsterItemConfig;
    readonly locked: boolean;
    readonly lockReason?: string;
}

interface GridsterLayoutEvent {
    readonly item: GridsterItemConfig;
}

@Component({
    selector: "app-workspace-grid",
    imports: [Gridster, GridsterItem, RemoteWidget, DsEmptyState, DsIconButton],
    templateUrl: "./workspace-grid.html",
    styleUrl: "./workspace-grid.scss",
})
export class WorkspaceGrid {
    private readonly store = inject(WorkbenchStore);
    private readonly access = inject(AccessService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly gridster = viewChild(Gridster);
    private readonly gridHeight = signal(0, {
        debugName: "workspaceGrid.gridHeight",
    });

    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly active = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly compact = input<boolean>(false);
    readonly canManageWidgets = input<boolean>(false);
    readonly editWidget = output<WorkspaceWidget>();
    readonly removeWidget = output<WorkspaceWidget>();
    readonly widgetAction = output<WidgetAction>();

    protected readonly widgets = this.store.selectWorkspaceWidgets(
        this.workspaceId,
    );
    protected readonly widgetViews = computed<readonly WorkspaceWidgetView[]>(
        () =>
            this.widgets().flatMap((widget) => {
                const decision = this.access.widgetDecision(
                    this.appId(),
                    this.workspaceId(),
                    widget.type,
                );
                if (decision.level === "hidden") {
                    return [];
                }
                return [
                    {
                        widget,
                        locked: decision.level === "locked",
                        lockReason: decision.reason,
                    },
                ];
            }),
        { debugName: "workspaceGrid.widgetViews" },
    );
    private readonly entrySource = computed(() => ({
        views: this.widgetViews(),
        canManageWidgets: this.canManageWidgets(),
    }));
    protected readonly entries = linkedSignal<
        {
            readonly views: readonly WorkspaceWidgetView[];
            readonly canManageWidgets: boolean;
        },
        readonly GridsterWidgetEntry[]
    >({
        source: this.entrySource,
        computation: ({ views, canManageWidgets }, previous) => {
            const previousEntries = new Map<string, GridsterWidgetEntry>();
            for (const entry of previous?.value ?? []) {
                previousEntries.set(entry.widget.metadata.uuid, entry);
            }
            return views.map(({ widget, locked, lockReason }) => {
                const uuid = widget.metadata.uuid;
                const existing = previousEntries.get(uuid);
                const editable = !locked && canManageWidgets;
                const layout = widget.layout;
                if (
                    existing &&
                    existing.locked === locked &&
                    existing.item.dragEnabled === editable &&
                    existing.item.resizeEnabled === editable &&
                    existing.item.x === layout.x &&
                    existing.item.y === layout.y &&
                    existing.item.cols === layout.cols &&
                    existing.item.rows === layout.rows
                ) {
                    return { widget, item: existing.item, locked, lockReason };
                }
                const item: GridsterItemConfig = {
                    x: layout.x,
                    y: layout.y,
                    cols: layout.cols,
                    rows: layout.rows,
                    id: uuid,
                    dragEnabled: editable,
                    resizeEnabled: editable,
                };
                return { widget, item, locked, lockReason };
            });
        },
        debugName: "workspaceGrid.entries",
    });
    protected readonly hasWidgets = computed(() => this.entries().length > 0, {
        debugName: "workspaceGrid.hasWidgets",
    });
    protected readonly sortedEntries = computed<readonly GridsterWidgetEntry[]>(
        () =>
            [...this.entries()].sort(
                (first, second) =>
                    first.widget.layout.y - second.widget.layout.y ||
                    first.widget.layout.x - second.widget.layout.x,
            ),
        { debugName: "workspaceGrid.sortedEntries" },
    );

    constructor() {
        let resizeFrame: number | null = null;
        const scheduleResize = (): void => {
            if (resizeFrame !== null) {
                return;
            }
            resizeFrame = requestAnimationFrame(() => {
                resizeFrame = null;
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
            { debugName: "workspaceGrid.resizeOnActivate" },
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

    protected readonly gridsterOptions = computed<GridsterConfig>(() => ({
        gridType: GridType.Fit,
        compactType: CompactType.CompactUp,
        margin: WIDGET_GRID_MARGIN,
        outerMargin: false,
        minCols: WIDGET_GRID_COLUMNS,
        maxCols: WIDGET_GRID_COLUMNS,
        minRows: widgetGridMinRowsForHeight(this.gridHeight()),
        maxRows: WIDGET_GRID_MAX_ROWS,
        minItemCols: WIDGET_MIN_COLS,
        minItemRows: WIDGET_MIN_ROWS,
        maxItemCols: WIDGET_MAX_COLS,
        maxItemRows: WIDGET_MAX_ROWS,
        // Keep the height-fitting grid layout at narrow widths instead of
        // allowing Gridster's mobile mode to stack and scroll items.
        mobileBreakpoint: 0,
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
        scrollToNewItems: false,
        disableWarnings: true,
    }));

    protected onWidgetAction(
        widget: WorkspaceWidget,
        action: WidgetAction,
    ): void {
        switch (action.type) {
            case "edit":
                this.editWidget.emit(widget);
                break;
            case "remove":
                this.removeWidget.emit(widget);
                break;
            case "notify":
                this.widgetAction.emit(action);
                break;
        }
    }

    protected onItemLayoutChange(event: GridsterLayoutEvent): void {
        if (!this.canManageWidgets()) {
            return;
        }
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

    protected stackHeight(widget: WorkspaceWidget): number {
        return widgetStackHeightForRows(widget.layout.rows);
    }

    protected entryIndex(entry: GridsterWidgetEntry): number {
        return this.sortedEntries().indexOf(entry);
    }

    protected moveStackWidget(
        widget: WorkspaceWidget,
        direction: -1 | 1,
    ): void {
        if (!this.canManageWidgets()) {
            return;
        }
        const ordered = this.sortedEntries().map((entry) => entry.widget);
        const index = ordered.findIndex(
            (item) => item.metadata.uuid === widget.metadata.uuid,
        );
        const targetIndex = index + direction;
        if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) {
            return;
        }
        const neighbor = ordered[targetIndex];
        const otherLayouts = ordered
            .filter(
                (item) =>
                    item.metadata.uuid !== widget.metadata.uuid &&
                    item.metadata.uuid !== neighbor.metadata.uuid,
            )
            .map((item) => item.layout);
        let movedLayout;
        let neighborLayout;
        if (direction === 1) {
            neighborLayout = findAvailableLayout(
                otherLayouts,
                neighbor.layout,
                widget.layout,
            );
            movedLayout = findAvailableLayout(
                [...otherLayouts, neighborLayout],
                widget.layout,
                {
                    x: neighborLayout.x,
                    y: neighborLayout.y + neighborLayout.rows,
                },
            );
        } else {
            movedLayout = findAvailableLayout(
                otherLayouts,
                widget.layout,
                neighbor.layout,
            );
            neighborLayout = findAvailableLayout(
                [...otherLayouts, movedLayout],
                neighbor.layout,
                {
                    x: movedLayout.x,
                    y: movedLayout.y + movedLayout.rows,
                },
            );
        }
        this.store.updateLayout(
            this.workspaceId(),
            widget.metadata.uuid,
            movedLayout,
        );
        this.store.updateLayout(
            this.workspaceId(),
            neighbor.metadata.uuid,
            neighborLayout,
        );
    }
}
