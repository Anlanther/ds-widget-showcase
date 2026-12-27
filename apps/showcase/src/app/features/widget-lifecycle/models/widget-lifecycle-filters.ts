import type { DsSelectOption } from "@design-system/forms";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleFilters,
    WidgetLifecycleGroup,
    WidgetLifecycleStatus,
} from "./widget-lifecycle.model";
import { lifecycleReviewOverdue } from "./widget-lifecycle-presenters";

export type WidgetLifecycleAttention = WidgetLifecycleFilters["attention"];

export const LIFECYCLE_ENVIRONMENT_OPTIONS: readonly DsSelectOption[] = [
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

export const LIFECYCLE_STATUS_OPTIONS: readonly DsSelectOption[] = [
    { value: "all", label: "All lifecycle states" },
    { value: "active", label: "Active" },
    { value: "experimental", label: "Experimental" },
    { value: "deprecated", label: "Deprecated" },
    { value: "retired", label: "Retired" },
];

export const LIFECYCLE_ATTENTION_OPTIONS: readonly DsSelectOption[] = [
    { value: "all", label: "All widgets" },
    { value: "unused", label: "Available with no recorded usage" },
    { value: "saved", label: "Used in saved user placements" },
    { value: "blocked-retirement", label: "Retirement blockers" },
    { value: "review-due", label: "Lifecycle review overdue" },
];

export function normalizeLifecycleFilter(value: string): string {
    return value.trim().toLowerCase();
}

export function isLifecycleStatus(
    value: string,
): value is WidgetLifecycleStatus {
    return (
        value === "experimental" ||
        value === "active" ||
        value === "deprecated" ||
        value === "retired"
    );
}

export function isLifecycleAttention(
    value: string,
): value is WidgetLifecycleAttention {
    return (
        value === "all" ||
        value === "unused" ||
        value === "saved" ||
        value === "blocked-retirement" ||
        value === "review-due"
    );
}

export function matchesLifecycleAttention(
    widget: WidgetLifecycleEntry,
    attention: WidgetLifecycleAttention,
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
            return lifecycleReviewOverdue(widget);
    }
}

export function filterLifecycleWidgets(
    widgets: readonly WidgetLifecycleEntry[],
    filters: WidgetLifecycleFilters,
): readonly WidgetLifecycleEntry[] {
    const term = normalizeLifecycleFilter(filters.query);
    return widgets.filter((widget) => {
        if (
            filters.domainId !== "all" &&
            widget.domainId !== filters.domainId
        ) {
            return false;
        }
        if (
            filters.widgetGroupId !== "all" &&
            widget.widgetGroupId !== filters.widgetGroupId
        ) {
            return false;
        }
        if (
            filters.status !== "all" &&
            widget.lifecycle.status !== filters.status
        ) {
            return false;
        }
        if (!matchesLifecycleAttention(widget, filters.attention)) {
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
}

export function lifecycleDomainOptions(
    widgets: readonly WidgetLifecycleEntry[],
): readonly DsSelectOption[] {
    const domains = Array.from(
        new Set(widgets.map((widget) => widget.domainId)),
    ).sort((first, second) => first.localeCompare(second));
    return [
        { value: "all", label: "All domains" },
        ...domains.map((domainId) => ({
            value: domainId,
            label: domainId,
        })),
    ];
}

export function lifecycleGroupOptions(
    groups: Readonly<Record<string, readonly WidgetLifecycleGroup[]>>,
    domainId: string,
): readonly DsSelectOption[] {
    const groupsById = new Map<string, WidgetLifecycleGroup>();
    const domains =
        domainId === "all"
            ? Object.values(groups)
            : [groups[domainId] ?? []];
    for (const domainGroups of domains) {
        for (const group of domainGroups) {
            if (!groupsById.has(group.id)) {
                groupsById.set(group.id, group);
            }
        }
    }
    const options = Array.from(groupsById.values()).sort(
        (first, second) =>
            first.name.localeCompare(second.name) ||
            first.id.localeCompare(second.id),
    );
    return [
        { value: "all", label: "All capability groups" },
        ...options.map((group) => ({
            value: group.id,
            label: group.name,
        })),
    ];
}
