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
import type { WidgetLayout } from "../../models/workbench.model";
import { WidgetPlacementDragStore } from "../../state/widget-placement-drag/widget-placement-drag.store";
import { WorkbenchStore } from "../../state/workbench/workbench.store";
import { WIDGET_MENU_ALL_CATEGORY } from "./constants/widget-menu.constants";
import { WidgetMenuItemDragController } from "./widget-menu-item-drag.controller";
import { WidgetMenuPanelController } from "./widget-menu-panel.controller";
import {
    buildCategoryOptions,
    buildTagOptions,
    categoryFilterFromValue,
    countPlacedWidgets,
    filterWidgets,
    groupWidgets,
    normalizeTagFilter,
} from "./utils/widget-menu-filters.utils";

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
        "[style.left.px]": "panel.position().x",
        "[style.top.px]": "panel.position().y",
        "[style.visibility]": "panel.placed() ? null : 'hidden'",
        "[class.widget-menu--dragging]": "panel.dragging()",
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
    protected readonly panel = new WidgetMenuPanelController(this.host);
    private readonly itemDrag = new WidgetMenuItemDragController(
        this.placementDrag,
    );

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
    private readonly placedCounts = computed(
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
    protected readonly query = signal("", { debugName: "widgetMenu.query" });
    protected readonly categoryFilter = signal(WIDGET_MENU_ALL_CATEGORY, {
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
            this.categoryFilter() !== WIDGET_MENU_ALL_CATEGORY ||
            this.selectedTags().length > 0,
        { debugName: "widgetMenu.hasFilters" },
    );
    protected readonly groups = computed(
        () =>
            groupWidgets(
                filterWidgets(this.widgets(), {
                    query: this.query(),
                    categoryFilter: this.categoryFilter(),
                    selectedTags: this.selectedTags(),
                }),
            ),
        { debugName: "widgetMenu.groups" },
    );

    constructor() {
        afterNextRender(() => this.panel.initialize());
        this.destroyRef.onDestroy(() => {
            this.panel.destroy();
            this.itemDrag.destroy();
        });
    }

    protected toggleCollapsed(): void {
        this.collapsed.update((value) => !value);
    }

    protected onCategoryChange(value: DsChipListValue): void {
        this.categoryFilter.set(categoryFilterFromValue(value));
    }

    protected onTagsChange(value: DsSelectValue): void {
        this.selectedTags.set(normalizeTagFilter(value));
    }

    protected clearFilters(): void {
        this.query.set("");
        this.categoryFilter.set(WIDGET_MENU_ALL_CATEGORY);
        this.selectedTags.set([]);
    }

    protected placedCount(type: string): number {
        return this.placedCounts()[type] ?? 0;
    }

    protected add(entry: WidgetMenuWidget, event: Event): void {
        if (this.itemDrag.consumeClickSuppression(event)) {
            return;
        }
        this.addWidget(entry);
    }

    protected closeMenu(): void {
        this.itemDrag.cancelActive();
        this.close.emit();
    }

    protected onItemPointerDown(
        event: PointerEvent,
        entry: WidgetMenuWidget,
    ): void {
        if (!this.canAdd(entry)) {
            return;
        }
        this.itemDrag.begin(event, entry, {
            appId: this.appId(),
            workspaceId: this.workspaceId(),
        });
    }

    protected onPointerMove(event: PointerEvent): void {
        this.itemDrag.move(event);
    }

    protected onPointerEnd(event: PointerEvent): void {
        const drop = this.itemDrag.end(event);
        if (!drop || drop.preview.workspaceId !== this.workspaceId()) {
            return;
        }
        this.addWidget(drop.entry, drop.preview.layout);
    }

    protected onPointerCancel(event: PointerEvent): void {
        this.itemDrag.cancel(event);
    }

    protected retry(): void {
        this.catalog.reload();
    }

    private canAdd(entry: WidgetMenuWidget): boolean {
        return (
            entry.access.level === "visible" && this.access.canManageWidgets()
        );
    }

    private addWidget(
        entry: WidgetMenuWidget,
        preferred?: Pick<WidgetLayout, "x" | "y">,
    ): void {
        if (!this.canAdd(entry)) {
            return;
        }
        const created = this.store.addWidgetFromDefinition(
            this.workspaceId(),
            entry.metadata,
            preferred,
        );
        if (!created) {
            return;
        }
        this.notice.emit(
            `Added ${created.metadata.name} to ${this.workspaceLabel()}`,
        );
    }
}
