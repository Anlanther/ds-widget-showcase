import {
    Component,
    DestroyRef,
    ElementRef,
    afterNextRender,
    computed,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsBanner,
    DsBannerAction,
    DsDragHandle,
    DsIcon,
    DsIconButton,
    DsIconTile,
} from "@design-system/ui";
import { DsChipList, DsInput, DsSelect } from "@design-system/forms";
import type { DsChipListValue, DsSelectValue } from "@design-system/forms";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import { AccessService } from "../../../../core/state/access.service";
import type { WidgetMenuWidget } from "../../models/widget-menu.model";
import { WidgetPlacementDragStore } from "../../state/widget-placement-drag/widget-placement-drag.store";
import { WorkbenchStore } from "../../state/workbench/workbench.store";
import {
    buildCategoryOptions,
    buildTagOptions,
    countPlacedWidgets,
    filterWidgets,
    groupWidgets,
} from "./widget-menu-filters";
import {
    clampWidgetMenuPosition,
    dragWidgetMenuPosition,
    initialWidgetMenuPosition,
    keyboardWidgetMenuPosition,
    type WidgetMenuDrag,
    type WidgetMenuPoint,
} from "./widget-menu-position";

interface WidgetMenuPointerDrag {
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly entry: WidgetMenuWidget;
    readonly source: HTMLElement;
    active: boolean;
    cancelled: boolean;
}

const WIDGET_DRAG_THRESHOLD = 6;

@Component({
    selector: "app-widget-menu",
    imports: [
        DsBadge,
        DsBanner,
        DsBannerAction,
        DsChipList,
        DsDragHandle,
        DsIcon,
        DsIconButton,
        DsIconTile,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./widget-menu.html",
    styleUrl: "./widget-menu.scss",
    host: {
        role: "region",
        "aria-label": "Widget menu",
        "[style.left.px]": "position().x",
        "[style.top.px]": "position().y",
        "[style.visibility]": "placed() ? null : 'hidden'",
        "[class.widget-menu--dragging]": "dragging()",
        "[class.widget-menu--collapsed]": "collapsed()",
        "[class.widget-menu--docked]": "docked()",
        "[class.widget-menu--dragging-widget]": "draggingType() !== null",
    },
})
export class WidgetMenu {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly destroyRef = inject(DestroyRef);
    private readonly catalog = inject(WidgetCatalog);
    private readonly access = inject(AccessService);
    private readonly store = inject(WorkbenchStore);
    private readonly placementDrag = inject(WidgetPlacementDragStore);
    private parent: HTMLElement | null = null;
    private resizeObserver: ResizeObserver | undefined;
    private drag: WidgetMenuDrag | undefined;
    private pointerDrag: WidgetMenuPointerDrag | undefined;
    private escapeListener: ((event: KeyboardEvent) => void) | undefined;
    private suppressNextClick = false;
    private clickSuppressionTimer: number | undefined;

    readonly appId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly workspaceLabel = input.required<string>();
    readonly docked = input<boolean>(false);

    readonly close = output<void>();
    readonly notice = output<string>();

    private readonly workspaceWidgets = this.store.selectWorkspaceWidgets(
        this.workspaceId,
    );
    protected readonly widgets = computed<readonly WidgetMenuWidget[]>(
        () =>
            this.catalog.entries().flatMap((entry) => {
                if (entry.disabled) {
                    return [];
                }
                const access = this.access.widgetDecision(
                    this.appId(),
                    this.workspaceId(),
                    entry.metadata.type,
                );
                return access.level === "hidden"
                    ? []
                    : [
                          {
                              metadata: entry.metadata,
                              access,
                              ...(entry.domainId
                                  ? { domainId: entry.domainId }
                                  : {}),
                              ...(entry.widgetGroupId
                                  ? { widgetGroupId: entry.widgetGroupId }
                                  : {}),
                              ...(entry.widgetGroupName
                                  ? { widgetGroupName: entry.widgetGroupName }
                                  : {}),
                          },
                      ];
            }),
        { debugName: "widgetMenu.widgets" },
    );
    protected readonly placedCounts = computed(
        () => countPlacedWidgets(this.workspaceWidgets()),
        { debugName: "widgetMenu.placedCounts" },
    );
    protected readonly loading = this.catalog.loading;
    protected readonly hasError = this.catalog.hasError;
    protected readonly failedRemotes = computed(
        () => this.catalog.failures().length,
        { debugName: "widgetMenu.failedRemotes" },
    );
    protected readonly draggingType = computed<string | null>(
        () => {
            const active = this.placementDrag.active();
            if (!active || active.workspaceId !== this.workspaceId()) {
                return null;
            }
            return active.metadata.type;
        },
        { debugName: "widgetMenu.draggingType" },
    );

    protected readonly collapsed = signal(false, {
        debugName: "widgetMenu.collapsed",
    });
    protected readonly dragging = signal(false, {
        debugName: "widgetMenu.dragging",
    });
    protected readonly placed = signal(false, {
        debugName: "widgetMenu.placed",
    });
    protected readonly position = signal<WidgetMenuPoint>(
        { x: 0, y: 0 },
        { debugName: "widgetMenu.position" },
    );
    protected readonly query = signal("", { debugName: "widgetMenu.query" });
    protected readonly categoryFilter = signal("all", {
        debugName: "widgetMenu.categoryFilter",
    });
    protected readonly selectedTags = signal<readonly string[]>([], {
        debugName: "widgetMenu.selectedTags",
    });

    protected readonly categoryOptions = computed(
        () => buildCategoryOptions(this.widgets()),
        { debugName: "widgetMenu.categoryOptions" },
    );

    protected readonly tagOptions = computed(
        () => buildTagOptions(this.widgets()),
        { debugName: "widgetMenu.tagOptions" },
    );

    protected readonly hasFilters = computed(
        () =>
            this.query().trim().length > 0 ||
            this.categoryFilter() !== "all" ||
            this.selectedTags().length > 0,
        { debugName: "widgetMenu.hasFilters" },
    );

    protected readonly filteredWidgets = computed<readonly WidgetMenuWidget[]>(
        () =>
            filterWidgets(this.widgets(), {
                query: this.query(),
                categoryFilter: this.categoryFilter(),
                selectedTags: this.selectedTags(),
            }),
        { debugName: "widgetMenu.filteredWidgets" },
    );

    protected readonly groups = computed(
        () => groupWidgets(this.filteredWidgets()),
        { debugName: "widgetMenu.groups" },
    );

    constructor() {
        afterNextRender(() => this.initializePosition());
        this.destroyRef.onDestroy(() => {
            this.resizeObserver?.disconnect();
            this.resizeObserver = undefined;
            this.cancelPointerDrag();
            this.clearClickSuppression();
        });
    }

    protected toggleCollapsed(): void {
        this.collapsed.update((value) => !value);
    }

    protected onCategoryChange(value: DsChipListValue): void {
        this.categoryFilter.set(typeof value === "string" ? value : "all");
    }

    protected onTagsChange(value: DsSelectValue): void {
        if (Array.isArray(value)) {
            this.selectedTags.set([...value]);
            return;
        }
        if (typeof value === "string" && value.length > 0) {
            this.selectedTags.set([value]);
            return;
        }
        this.selectedTags.set([]);
    }

    protected clearFilters(): void {
        this.query.set("");
        this.categoryFilter.set("all");
        this.selectedTags.set([]);
    }

    protected placedCount(type: string): number {
        return this.placedCounts()[type] ?? 0;
    }

    protected add(entry: WidgetMenuWidget, event?: Event): void {
        if (this.suppressNextClick) {
            this.clearClickSuppression();
            event?.preventDefault();
            event?.stopPropagation();
            return;
        }
        if (
            entry.access.level !== "visible" ||
            !this.access.canManageWidgets()
        ) {
            return;
        }
        const created = this.store.addWidgetFromDefinition(
            this.workspaceId(),
            entry.metadata,
        );
        if (!created) {
            return;
        }
        this.notice.emit(
            `Added ${created.metadata.name} to ${this.workspaceLabel()}`,
        );
    }

    protected closeMenu(): void {
        this.cancelPointerDrag();
        this.close.emit();
    }

    protected onItemPointerDown(
        event: PointerEvent,
        entry: WidgetMenuWidget,
    ): void {
        this.beginPointerDrag(event, entry);
    }

    protected onPointerMove(event: PointerEvent): void {
        const drag = this.pointerDrag;
        if (!drag || drag.pointerId !== event.pointerId || drag.cancelled) {
            return;
        }
        if (!drag.active) {
            const distance = Math.hypot(
                event.clientX - drag.startX,
                event.clientY - drag.startY,
            );
            if (distance < WIDGET_DRAG_THRESHOLD) {
                return;
            }
            drag.active = true;
            this.placementDrag.start(
                {
                    appId: this.appId(),
                    workspaceId: this.workspaceId(),
                    metadata: drag.entry.metadata,
                },
                { x: event.clientX, y: event.clientY },
            );
            this.installEscapeListener();
        }
        event.preventDefault();
        this.placementDrag.move({ x: event.clientX, y: event.clientY });
    }

    protected onPointerEnd(event: PointerEvent): void {
        const drag = this.pointerDrag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        this.releasePointerCapture(drag);
        this.pointerDrag = undefined;
        this.removeEscapeListener();
        if (!drag.active && !drag.cancelled) {
            return;
        }
        event.preventDefault();
        this.suppressClickAfterDrag();
        if (drag.cancelled) {
            return;
        }
        const preview = this.placementDrag.finish();
        if (!preview || preview.workspaceId !== this.workspaceId()) {
            return;
        }
        const created = this.store.addWidgetFromDefinition(
            preview.workspaceId,
            drag.entry.metadata,
            { x: preview.layout.x, y: preview.layout.y },
        );
        if (!created) {
            return;
        }
        this.notice.emit(
            `Added ${created.metadata.name} to ${this.workspaceLabel()}`,
        );
    }

    protected onPointerCancel(event: PointerEvent): void {
        const drag = this.pointerDrag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        this.releasePointerCapture(drag);
        this.pointerDrag = undefined;
        this.removeEscapeListener();
        if (drag.active && !drag.cancelled) {
            this.placementDrag.cancel();
        }
    }

    protected retry(): void {
        this.catalog.reload();
    }

    protected onDragStart(event: PointerEvent): void {
        if (event.button !== 0 || !event.isPrimary) {
            return;
        }
        const handle = event.currentTarget;
        if (!(handle instanceof HTMLElement)) {
            return;
        }
        event.preventDefault();
        const button =
            event.target instanceof Element
                ? event.target.closest("button")
                : null;
        if (button instanceof HTMLElement) {
            button.focus({ preventScroll: true });
        } else {
            handle.focus({ preventScroll: true });
        }
        handle.setPointerCapture(event.pointerId);
        this.drag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: this.position().x,
            originY: this.position().y,
        };
        this.dragging.set(true);
    }

    protected onDragMove(event: PointerEvent): void {
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        this.setPosition(
            dragWidgetMenuPosition(drag, event.clientX, event.clientY),
        );
    }

    protected onDragEnd(event: PointerEvent): void {
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }
        const handle = event.currentTarget;
        if (
            handle instanceof HTMLElement &&
            handle.hasPointerCapture(event.pointerId)
        ) {
            handle.releasePointerCapture(event.pointerId);
        }
        this.drag = undefined;
        this.dragging.set(false);
    }

    protected onDragKeydown(event: KeyboardEvent): void {
        const next = keyboardWidgetMenuPosition(
            this.position(),
            event.key,
            event.shiftKey,
        );
        if (!next) {
            return;
        }
        event.preventDefault();
        this.setPosition(next);
    }

    private beginPointerDrag(
        event: PointerEvent,
        entry: WidgetMenuWidget,
    ): void {
        if (event.button !== 0 || !event.isPrimary) {
            return;
        }
        if (
            entry.access.level !== "visible" ||
            !this.access.canManageWidgets() ||
            this.pointerDrag
        ) {
            return;
        }
        const source = event.currentTarget;
        if (!(source instanceof HTMLElement)) {
            return;
        }
        this.clearClickSuppression();
        try {
            source.setPointerCapture(event.pointerId);
        } catch {
            return;
        }
        this.pointerDrag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            entry,
            source,
            active: false,
            cancelled: false,
        };
    }

    private cancelPointerDrag(): void {
        const drag = this.pointerDrag;
        this.pointerDrag = undefined;
        this.removeEscapeListener();
        if (!drag) {
            return;
        }
        this.releasePointerCapture(drag);
        if (drag.active && !drag.cancelled) {
            this.placementDrag.cancel();
        }
    }

    private installEscapeListener(): void {
        if (this.escapeListener) {
            return;
        }
        this.escapeListener = (event) => {
            if (event.key !== "Escape") {
                return;
            }
            const drag = this.pointerDrag;
            if (!drag) {
                return;
            }
            event.preventDefault();
            drag.cancelled = true;
            drag.active = false;
            this.placementDrag.cancel();
            this.removeEscapeListener();
        };
        window.addEventListener("keydown", this.escapeListener, true);
    }

    private removeEscapeListener(): void {
        if (!this.escapeListener) {
            return;
        }
        window.removeEventListener("keydown", this.escapeListener, true);
        this.escapeListener = undefined;
    }

    private releasePointerCapture(drag: WidgetMenuPointerDrag): void {
        try {
            if (drag.source.hasPointerCapture(drag.pointerId)) {
                drag.source.releasePointerCapture(drag.pointerId);
            }
        } catch {
            // Pointer capture can already be released by the browser.
        }
    }

    private suppressClickAfterDrag(): void {
        this.suppressNextClick = true;
        if (this.clickSuppressionTimer !== undefined) {
            window.clearTimeout(this.clickSuppressionTimer);
        }
        this.clickSuppressionTimer = window.setTimeout(() => {
            this.suppressNextClick = false;
            this.clickSuppressionTimer = undefined;
        }, 0);
    }

    private clearClickSuppression(): void {
        this.suppressNextClick = false;
        if (this.clickSuppressionTimer !== undefined) {
            window.clearTimeout(this.clickSuppressionTimer);
            this.clickSuppressionTimer = undefined;
        }
    }

    private initializePosition(): void {
        const host = this.host.nativeElement;
        const parent = host.parentElement;
        if (!parent) {
            return;
        }
        this.parent = parent;
        const parentRect = parent.getBoundingClientRect();
        const header = parent.querySelector<HTMLElement>(".workspace-header");
        this.placed.set(true);
        this.setPosition(
            initialWidgetMenuPosition({
                parentWidth: parent.clientWidth,
                hostWidth: host.offsetWidth,
                headerBottom: header?.getBoundingClientRect().bottom,
                parentTop: parentRect.top,
            }),
        );

        if (typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() =>
                this.clampPosition(),
            );
            this.resizeObserver.observe(parent);
            this.resizeObserver.observe(host);
        }
    }

    private clampPosition(): void {
        if (!this.placed()) {
            return;
        }
        this.setPosition(this.position());
    }

    private setPosition(point: WidgetMenuPoint): void {
        const parent = this.parent;
        if (!parent) {
            this.position.set(point);
            return;
        }
        const host = this.host.nativeElement;
        this.position.set(
            clampWidgetMenuPosition(point, {
                parentWidth: parent.clientWidth,
                parentHeight: parent.clientHeight,
                hostWidth: host.offsetWidth,
                hostHeight: host.offsetHeight,
            }),
        );
    }
}
