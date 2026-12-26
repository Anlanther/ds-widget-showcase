import { Component, computed, inject, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsBanner,
    DsButton,
    DsEmptyState,
    DsPageHeader,
} from "@design-system/ui";
import type { DsBadgeVariant } from "@design-system/ui";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
    WidgetLifecycleStatus,
} from "./models/widget-lifecycle.model";
import {
    WidgetLifecycleStore,
    type WidgetLifecycleEnvironment,
} from "./state/widget-lifecycle.store";

type AttentionFilter =
    "all" | "unused" | "saved" | "blocked-retirement" | "review-due";

interface ConsolidationCandidate {
    readonly widget: WidgetLifecycleEntry;
    readonly score: number;
    readonly reasons: readonly string[];
}

const ENVIRONMENT_OPTIONS: readonly DsSelectOption[] = [
    {
        value: "development",
        label: "Development",
        description: "Non-production verification environment",
    },
    {
        value: "preview",
        label: "Preview",
        description: "Early build preview environment",
    },
];

const STATUS_OPTIONS: readonly DsSelectOption[] = [
    { value: "all", label: "All lifecycle states" },
    { value: "active", label: "Active" },
    { value: "experimental", label: "Experimental" },
    { value: "deprecated", label: "Deprecated" },
    { value: "retired", label: "Retired" },
];

const ATTENTION_OPTIONS: readonly DsSelectOption[] = [
    { value: "all", label: "All widgets" },
    { value: "unused", label: "Available with no recorded usage" },
    { value: "saved", label: "Used in saved user placements" },
    { value: "blocked-retirement", label: "Retirement blockers" },
    { value: "review-due", label: "Lifecycle review overdue" },
];

function normalize(value: string): string {
    return value.trim().toLowerCase();
}

function sharedValues(
    first: readonly string[],
    second: readonly string[],
): readonly string[] {
    const secondSet = new Set(second.map(normalize));
    return first.filter((value) => secondSet.has(normalize(value)));
}

function isStatus(value: string): value is WidgetLifecycleStatus {
    return (
        value === "experimental" ||
        value === "active" ||
        value === "deprecated" ||
        value === "retired"
    );
}

function isAttention(value: string): value is AttentionFilter {
    return (
        value === "all" ||
        value === "unused" ||
        value === "saved" ||
        value === "blocked-retirement" ||
        value === "review-due"
    );
}

@Component({
    selector: "app-widget-lifecycle-page",
    imports: [
        DsBadge,
        DsBanner,
        DsButton,
        DsDatePipe,
        DsEmptyState,
        DsInline,
        DsInput,
        DsPageHeader,
        DsSelect,
    ],
    templateUrl: "./widget-lifecycle-page.html",
    styleUrl: "./widget-lifecycle-page.scss",
})
export class WidgetLifecyclePage {
    protected readonly store = inject(WidgetLifecycleStore);

    protected readonly environmentOptions = ENVIRONMENT_OPTIONS;
    protected readonly statusOptions = STATUS_OPTIONS;
    protected readonly attentionOptions = ATTENTION_OPTIONS;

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
    protected readonly attentionFilter = signal<AttentionFilter>("all", {
        debugName: "widgetLifecyclePage.attentionFilter",
    });
    protected readonly selectedWidgetType = signal<string | null>(null, {
        debugName: "widgetLifecyclePage.selectedWidgetType",
    });

    protected readonly domainOptions = computed<readonly DsSelectOption[]>(
        () => {
            const domains = Array.from(
                new Set(this.store.widgets().map((widget) => widget.domainId)),
            ).sort((first, second) => first.localeCompare(second));
            return [
                { value: "all", label: "All domains" },
                ...domains.map((domainId) => ({
                    value: domainId,
                    label: domainId,
                })),
            ];
        },
        { debugName: "widgetLifecyclePage.domainOptions" },
    );

    protected readonly groupOptions = computed<readonly DsSelectOption[]>(
        () => {
            const domainId = this.domainFilter();
            const groupsById = new Map<string, WidgetLifecycleGroup>();
            const domains =
                domainId === "all"
                    ? Object.values(this.store.groups())
                    : [this.store.groups()[domainId] ?? []];
            for (const groups of domains) {
                for (const group of groups) {
                    if (!groupsById.has(group.id)) {
                        groupsById.set(group.id, group);
                    }
                }
            }
            const groups = Array.from(groupsById.values()).sort(
                (first, second) =>
                    first.name.localeCompare(second.name) ||
                    first.id.localeCompare(second.id),
            );
            return [
                { value: "all", label: "All capability groups" },
                ...groups.map((group) => ({
                    value: group.id,
                    label: group.name,
                })),
            ];
        },
        { debugName: "widgetLifecyclePage.groupOptions" },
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
    >(() => {
        const term = normalize(this.query());
        const domainId = this.domainFilter();
        const groupId = this.groupFilter();
        const status = this.statusFilter();
        const attention = this.attentionFilter();
        return this.store.widgets().filter((widget) => {
            if (domainId !== "all" && widget.domainId !== domainId) {
                return false;
            }
            if (groupId !== "all" && widget.widgetGroupId !== groupId) {
                return false;
            }
            if (status !== "all" && widget.lifecycle.status !== status) {
                return false;
            }
            if (!this.matchesAttention(widget, attention)) {
                return false;
            }
            if (!term) {
                return true;
            }
            return [
                widget.widgetType,
                widget.name,
                widget.description,
                widget.category,
                widget.projectId,
                widget.domainId,
                widget.widgetGroupId,
                ...widget.tags,
            ]
                .join(" ")
                .toLowerCase()
                .includes(term);
        });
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

    protected readonly consolidationCandidates = computed<
        readonly ConsolidationCandidate[]
    >(() => {
        const selected = this.selectedWidget();
        if (!selected) {
            return [];
        }
        const selectedChannels = [
            ...selected.capabilities.publishes,
            ...selected.capabilities.subscribes,
        ];
        const selectedWorkflows = selected.compositions.workflows.map(
            (workflow) => workflow.workflowId,
        );
        return this.store
            .widgets()
            .filter((widget) => widget.widgetType !== selected.widgetType)
            .map((widget) => {
                const reasons: string[] = [];
                let score = 0;
                if (
                    widget.domainId === selected.domainId &&
                    widget.widgetGroupId === selected.widgetGroupId
                ) {
                    score += 3;
                    reasons.push("same capability group");
                }
                if (widget.category === selected.category) {
                    score += 1;
                    reasons.push("same category");
                }
                const tags = sharedValues(selected.tags, widget.tags);
                if (tags.length > 0) {
                    score += tags.length;
                    reasons.push(
                        `${tags.length} shared tag${tags.length === 1 ? "" : "s"}`,
                    );
                }
                const channels = sharedValues(selectedChannels, [
                    ...widget.capabilities.publishes,
                    ...widget.capabilities.subscribes,
                ]);
                if (channels.length > 0) {
                    score += channels.length * 2;
                    reasons.push(
                        `${channels.length} shared message channel${channels.length === 1 ? "" : "s"}`,
                    );
                }
                const workflows = sharedValues(
                    selectedWorkflows,
                    widget.compositions.workflows.map(
                        (workflow) => workflow.workflowId,
                    ),
                );
                if (workflows.length > 0) {
                    score += workflows.length * 2;
                    reasons.push(
                        `${workflows.length} shared workflow${workflows.length === 1 ? "" : "s"}`,
                    );
                }
                return { widget, score, reasons };
            })
            .filter((candidate) => candidate.score >= 2)
            .sort(
                (first, second) =>
                    second.score - first.score ||
                    first.widget.name.localeCompare(second.widget.name),
            )
            .slice(0, 5);
    });

    protected onEnvironmentChange(value: DsSelectValue): void {
        if (value === "preview" || value === "development") {
            this.store.setEnvironment(value as WidgetLifecycleEnvironment);
        }
    }

    protected onDomainChange(value: DsSelectValue): void {
        this.domainFilter.set(
            typeof value === "string" && value.length > 0 ? value : "all",
        );
        this.groupFilter.set("all");
    }

    protected onGroupChange(value: DsSelectValue): void {
        this.groupFilter.set(
            typeof value === "string" && value.length > 0 ? value : "all",
        );
    }

    protected onStatusChange(value: DsSelectValue): void {
        this.statusFilter.set(
            typeof value === "string" && isStatus(value) ? value : "all",
        );
    }

    protected onAttentionChange(value: DsSelectValue): void {
        this.attentionFilter.set(
            typeof value === "string" && isAttention(value) ? value : "all",
        );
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

    protected groupName(widget: WidgetLifecycleEntry): string {
        const groups: readonly WidgetLifecycleGroup[] =
            this.store.groups()[widget.domainId] ?? [];
        return (
            groups.find((group) => group.id === widget.widgetGroupId)?.name ??
            widget.widgetGroupId
        );
    }

    protected statusBadge(status: WidgetLifecycleStatus): DsBadgeVariant {
        switch (status) {
            case "active":
                return "success";
            case "experimental":
                return "info";
            case "deprecated":
                return "warning";
            case "retired":
                return "danger";
        }
    }

    protected reviewOverdue(widget: WidgetLifecycleEntry): boolean {
        const reviewBy = widget.lifecycle.reviewBy;
        return Boolean(
            reviewBy && DateService.isBefore(reviewBy, DateService.nowISO()),
        );
    }

    protected usageLabel(widget: WidgetLifecycleEntry): string {
        if (widget.usage.renders === 0) {
            return "No recorded renders";
        }
        return `${widget.usage.renders} render${widget.usage.renders === 1 ? "" : "s"}, ${widget.usage.activeUsers} user${widget.usage.activeUsers === 1 ? "" : "s"}`;
    }

    protected readinessLabel(widget: WidgetLifecycleEntry): string {
        if (
            widget.lifecycle.status === "deprecated" ||
            widget.lifecycle.status === "retired"
        ) {
            return widget.retirementBlockers.length === 0
                ? "Ready to retire"
                : `${widget.retirementBlockers.length} blocker${widget.retirementBlockers.length === 1 ? "" : "s"}`;
        }
        return "Not in retirement";
    }

    private matchesAttention(
        widget: WidgetLifecycleEntry,
        attention: AttentionFilter,
    ): boolean {
        switch (attention) {
            case "all":
                return true;
            case "unused":
                return (
                    Boolean(widget.release?.available) &&
                    widget.usage.renders === 0
                );
            case "saved":
                return widget.saved.placements > 0;
            case "blocked-retirement":
                return (
                    (widget.lifecycle.status === "deprecated" ||
                        widget.lifecycle.status === "retired") &&
                    widget.retirementBlockers.length > 0
                );
            case "review-due":
                return this.reviewOverdue(widget);
        }
    }
}
