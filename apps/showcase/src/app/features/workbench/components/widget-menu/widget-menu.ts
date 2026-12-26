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
    },
})
export class WidgetMenu {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly destroyRef = inject(DestroyRef);
    private readonly catalog = inject(WidgetCatalog);
    private readonly access = inject(AccessService);
    private readonly store = inject(WorkbenchStore);
    private parent: HTMLElement | null = null;
    private resizeObserver: ResizeObserver | undefined;
    private drag: WidgetMenuDrag | undefined;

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

    protected add(entry: WidgetMenuWidget): void {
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
