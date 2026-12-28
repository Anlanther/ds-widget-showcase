import {
    Component,
    ElementRef,
    computed,
    effect,
    inject,
    input,
    output,
} from "@angular/core";
import { DsIconButton } from "@design-system/ui";
import type { WidgetMetadata } from "@shared-state/shared-state";
import {
    WIDGET_STACK_COLLAPSED_HEIGHT,
    widgetStackHeightForRows,
} from "../../../constants/widget-grid.constants";
import { WidgetPlacementDragStore } from "../../../state/widget-placement-drag/widget-placement-drag.store";
import type { WidgetPlacementDropPreview } from "../../../state/widget-placement-drag/widget-placement-drag.model";
import {
    findAvailableLayout,
    widgetDefaultSize,
} from "../../../state/workbench/widget-layout";
import { WorkbenchStore } from "../../../state/workbench/workbench.store";
import { WorkspaceWidgetSlot } from "../workspace-widget-slot/workspace-widget-slot";
import type {
    WorkspaceGridStackReorder,
    WorkspaceGridWidgetAction,
    WorkspaceGridWidgetFrameAction,
    WorkspaceWidgetView,
} from "../workspace-grid.model";

@Component({
    selector: "app-workspace-grid-stack",
    imports: [DsIconButton, WorkspaceWidgetSlot],
    templateUrl: "./workspace-grid-stack.html",
    styleUrl: "./workspace-grid-stack.scss",
})
export class WorkspaceGridStack {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly placementDrag = inject(WidgetPlacementDragStore);
    private readonly store = inject(WorkbenchStore);

    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly active = input<boolean>(true);
    readonly loading = input<boolean>(false);
    readonly canManageWidgets = input<boolean>(false);
    readonly views = input.required<readonly WorkspaceWidgetView[]>();

    readonly widgetAction = output<WorkspaceGridWidgetAction>();
    readonly frameAction = output<WorkspaceGridWidgetFrameAction>();
    readonly reorder = output<WorkspaceGridStackReorder>();

    private readonly workspaceWidgets = this.store.selectWorkspaceWidgets(
        this.workspaceId,
    );

    protected readonly orderedViews = computed<readonly WorkspaceWidgetView[]>(
        () =>
            [...this.views()].sort(
                (first, second) =>
                    first.widget.layout.y - second.widget.layout.y ||
                    first.widget.layout.x - second.widget.layout.x,
            ),
        { debugName: "workspaceGridStack.orderedViews" },
    );
    protected readonly dropPreview =
        computed<WidgetPlacementDropPreview | null>(
            () => {
                const preview = this.placementDrag.preview();
                return preview &&
                    preview.workspaceId === this.workspaceId() &&
                    preview.kind === "stack"
                    ? preview
                    : null;
            },
            { debugName: "workspaceGridStack.dropPreview" },
        );
    protected readonly dragWidgetName = computed(() => {
        const active = this.placementDrag.active();
        return active?.workspaceId === this.workspaceId()
            ? active.metadata.name
            : "";
    });

    constructor() {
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
            { debugName: "workspaceGridStack.dropTarget" },
        );
    }

    protected stackHeight(view: WorkspaceWidgetView): number {
        return view.collapsed
            ? WIDGET_STACK_COLLAPSED_HEIGHT
            : widgetStackHeightForRows(view.widget.layout.rows);
    }

    protected move(index: number, direction: -1 | 1): void {
        const ordered = this.orderedViews();
        const widget = ordered[index]?.widget;
        const neighbor = ordered[index + direction]?.widget;
        if (!widget || !neighbor) {
            return;
        }
        const upper = direction === -1 ? widget : neighbor;
        const lower = direction === -1 ? neighbor : widget;
        this.reorder.emit({ upper, lower });
    }

    private resolveDrop(
        clientX: number,
        clientY: number,
        definition: WidgetMetadata,
    ): WidgetPlacementDropPreview | null {
        const rect = this.host.nativeElement.getBoundingClientRect();
        if (
            clientX < rect.left ||
            clientX > rect.right ||
            clientY < rect.top ||
            clientY > rect.bottom
        ) {
            return null;
        }
        const layout = findAvailableLayout(
            this.workspaceWidgets().map((widget) => widget.layout),
            widgetDefaultSize(definition),
        );
        return {
            workspaceId: this.workspaceId(),
            kind: "stack",
            layout,
        };
    }
}
