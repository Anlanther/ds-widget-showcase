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
import type {
    DsChipListValue,
    DsChipOption,
    DsSelectOption,
    DsSelectValue,
} from "@design-system/forms";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import { AccessService } from "../../../../core/state/access.service";
import type { WidgetMenuWidget } from "../../models/widget-menu.model";
import { WorkbenchStore } from "../../state/workbench/workbench.store";

interface WidgetMenuPoint {
    readonly x: number;
    readonly y: number;
}

interface WidgetMenuDrag {
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly originX: number;
    readonly originY: number;
}

interface WidgetMenuGroup {
    readonly category: string;
    readonly widgets: readonly WidgetMenuWidget[];
}

const POSITION_MARGIN = 16;
const KEYBOARD_STEP = 16;
const KEYBOARD_STEP_LARGE = 48;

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
            this.catalog.definitions().flatMap((metadata) => {
                const access = this.access.widgetDecision(
                    this.appId(),
                    this.workspaceId(),
                    metadata.type,
                );
                return access.level === "hidden" ? [] : [{ metadata, access }];
            }),
        { debugName: "widgetMenu.widgets" },
    );
    protected readonly placedCounts = computed<
        Readonly<Record<string, number>>
    >(
        () => {
            const counts: Record<string, number> = {};
            for (const widget of this.workspaceWidgets()) {
                counts[widget.type] = (counts[widget.type] ?? 0) + 1;
            }
            return counts;
        },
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

    protected readonly categoryOptions = computed<readonly DsChipOption[]>(
        () => {
            const categories = Array.from(
                new Set(this.widgets().map((entry) => entry.metadata.category)),
            ).sort((first, second) => first.localeCompare(second));
            return [
                { value: "all", label: "All" },
                ...categories.map((category) => ({
                    value: category,
                    label: category,
                })),
            ];
        },
        { debugName: "widgetMenu.categoryOptions" },
    );

    protected readonly tagOptions = computed<readonly DsSelectOption[]>(
        () => {
            const tags = new Map<string, string>();
            for (const entry of this.widgets()) {
                for (const tag of entry.metadata.tags) {
                    const key = tag.toLowerCase();
                    if (!tags.has(key)) {
                        tags.set(key, tag);
                    }
                }
            }
            return Array.from(tags.values())
                .sort((first, second) => first.localeCompare(second))
                .map((tag) => ({ value: tag, label: tag }));
        },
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
        () => {
            const term = this.query().trim().toLowerCase();
            const category = this.categoryFilter();
            const selectedTags = this.selectedTags();
            return this.widgets()
                .filter((entry) => {
                    const widget = entry.metadata;
                    if (category !== "all" && widget.category !== category) {
                        return false;
                    }
                    if (
                        selectedTags.length > 0 &&
                        !selectedTags.every((selected) =>
                            widget.tags.some(
                                (tag) =>
                                    tag.toLowerCase() ===
                                    selected.toLowerCase(),
                            ),
                        )
                    ) {
                        return false;
                    }
                    if (!term) {
                        return true;
                    }
                    const index = [
                        widget.name,
                        widget.description,
                        widget.type,
                        widget.category,
                        ...widget.tags,
                    ]
                        .join(" ")
                        .toLowerCase();
                    return index.includes(term);
                })
                .sort(
                    (first, second) =>
                        first.metadata.category.localeCompare(
                            second.metadata.category,
                        ) ||
                        first.metadata.name.localeCompare(second.metadata.name),
                );
        },
        { debugName: "widgetMenu.filteredWidgets" },
    );

    protected readonly groups = computed<readonly WidgetMenuGroup[]>(
        () => {
            const groups = new Map<string, WidgetMenuWidget[]>();
            for (const entry of this.filteredWidgets()) {
                const items = groups.get(entry.metadata.category) ?? [];
                items.push(entry);
                groups.set(entry.metadata.category, items);
            }
            return Array.from(groups.entries()).map(([category, widgets]) => ({
                category,
                widgets,
            }));
        },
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
        this.setPosition({
            x: drag.originX + event.clientX - drag.startX,
            y: drag.originY + event.clientY - drag.startY,
        });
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
        const current = this.position();
        const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
        let x = current.x;
        let y = current.y;

        switch (event.key) {
            case "ArrowLeft":
                x -= step;
                break;
            case "ArrowRight":
                x += step;
                break;
            case "ArrowUp":
                y -= step;
                break;
            case "ArrowDown":
                y += step;
                break;
            default:
                return;
        }

        event.preventDefault();
        this.setPosition({ x, y });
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
        const desiredTop = header
            ? header.getBoundingClientRect().bottom -
              parentRect.top +
              POSITION_MARGIN
            : POSITION_MARGIN;
        this.placed.set(true);
        this.setPosition({
            x: parent.clientWidth - host.offsetWidth - POSITION_MARGIN,
            y: desiredTop,
        });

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
        const maxX = Math.max(0, parent.clientWidth - host.offsetWidth);
        const maxY = Math.max(0, parent.clientHeight - host.offsetHeight);
        this.position.set({
            x: Math.min(maxX, Math.max(0, point.x)),
            y: Math.min(maxY, Math.max(0, point.y)),
        });
    }
}
