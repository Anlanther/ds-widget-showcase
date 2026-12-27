import { Component, computed, inject, signal } from "@angular/core";
import { DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import { DsBadge, DsBanner, DsButton, DsPageHeader } from "@design-system/ui";
import { WidgetLifecycleDetail } from "./components/widget-lifecycle-detail/widget-lifecycle-detail";
import { WidgetLifecycleInventory } from "./components/widget-lifecycle-inventory/widget-lifecycle-inventory";
import { WidgetLifecycleMetrics } from "./components/widget-lifecycle-metrics/widget-lifecycle-metrics";
import { WidgetLifecycleToolbar } from "./components/widget-lifecycle-toolbar/widget-lifecycle-toolbar";
import { consolidationCandidates } from "./models/widget-lifecycle-analysis";
import {
    LIFECYCLE_ENVIRONMENT_OPTIONS,
    filterLifecycleWidgets,
    lifecycleDomainOptions,
    lifecycleGroupOptions,
    type WidgetLifecycleAttention,
} from "./models/widget-lifecycle-filters";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleFilters,
    WidgetLifecycleStatus,
} from "./models/widget-lifecycle.model";
import {
    WidgetLifecycleStore,
    type WidgetLifecycleEnvironment,
} from "./state/widget-lifecycle.store";

@Component({
    selector: "app-widget-lifecycle-page",
    imports: [
        DsBadge,
        DsBanner,
        DsButton,
        DsPageHeader,
        DsSelect,
        WidgetLifecycleDetail,
        WidgetLifecycleInventory,
        WidgetLifecycleMetrics,
        WidgetLifecycleToolbar,
    ],
    templateUrl: "./widget-lifecycle-page.html",
    styleUrl: "./widget-lifecycle-page.scss",
})
export class WidgetLifecyclePage {
    protected readonly store = inject(WidgetLifecycleStore);

    protected readonly environmentOptions = LIFECYCLE_ENVIRONMENT_OPTIONS;

    protected readonly query = signal("", {
        debugName: "widgetLifecyclePage.query",
    });
    protected readonly domainFilter = signal("all", {
        debugName: "widgetLifecyclePage.domainFilter",
    });
    protected readonly groupFilter = signal("all", {
        debugName: "widgetLifecyclePage.groupFilter",
    });
    protected readonly statusFilter = signal<WidgetLifecycleStatus | "all">(
        "all",
        { debugName: "widgetLifecyclePage.statusFilter" },
    );
    protected readonly attentionFilter = signal<WidgetLifecycleAttention>(
        "all",
        { debugName: "widgetLifecyclePage.attentionFilter" },
    );
    protected readonly selectedWidgetType = signal<string | null>(null, {
        debugName: "widgetLifecyclePage.selectedWidgetType",
    });

    protected readonly filterValues = computed<WidgetLifecycleFilters>(
        () => ({
            query: this.query(),
            domainId: this.domainFilter(),
            widgetGroupId: this.groupFilter(),
            status: this.statusFilter(),
            attention: this.attentionFilter(),
        }),
        { debugName: "widgetLifecyclePage.filterValues" },
    );

    protected readonly domainOptions = computed(() =>
        lifecycleDomainOptions(this.store.widgets()),
    );

    protected readonly groupOptions = computed(() =>
        lifecycleGroupOptions(this.store.groups(), this.domainFilter()),
    );

    protected readonly hasFilters = computed(
        () =>
            this.query().trim().length > 0 ||
            this.domainFilter() !== "all" ||
            this.groupFilter() !== "all" ||
            this.statusFilter() !== "all" ||
            this.attentionFilter() !== "all",
        { debugName: "widgetLifecyclePage.hasFilters" },
    );

    protected readonly filteredWidgets = computed<
        readonly WidgetLifecycleEntry[]
    >(() => filterLifecycleWidgets(this.store.widgets(), this.filterValues()), {
        debugName: "widgetLifecyclePage.filteredWidgets",
    });

    protected readonly selectedWidget = computed<
        WidgetLifecycleEntry | undefined
    >(() => {
        const widgets = this.filteredWidgets();
        return (
            widgets.find(
                (widget) => widget.widgetType === this.selectedWidgetType(),
            ) ?? widgets[0]
        );
    });

    protected readonly activeWidgetType = computed(
        () => this.selectedWidget()?.widgetType ?? null,
        { debugName: "widgetLifecyclePage.activeWidgetType" },
    );

    protected readonly consolidationCandidates = computed(() =>
        consolidationCandidates(this.store.widgets(), this.selectedWidget()),
    );

    protected onEnvironmentChange(value: DsSelectValue): void {
        if (value === "preview" || value === "development") {
            this.store.setEnvironment(value as WidgetLifecycleEnvironment);
        }
    }

    protected onDomainChange(value: string): void {
        this.domainFilter.set(value);
        this.groupFilter.set("all");
    }

    protected onGroupChange(value: string): void {
        this.groupFilter.set(value);
    }

    protected onStatusChange(value: WidgetLifecycleStatus | "all"): void {
        this.statusFilter.set(value);
    }

    protected onAttentionChange(value: WidgetLifecycleAttention): void {
        this.attentionFilter.set(value);
    }

    protected selectWidget(widgetType: string): void {
        this.selectedWidgetType.set(widgetType);
    }

    protected clearFilters(): void {
        this.query.set("");
        this.domainFilter.set("all");
        this.groupFilter.set("all");
        this.statusFilter.set("all");
        this.attentionFilter.set("all");
    }
}
