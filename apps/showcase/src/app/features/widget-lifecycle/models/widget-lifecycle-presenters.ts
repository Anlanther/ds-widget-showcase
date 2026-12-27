import { DateService } from "@date-service/date-service";
import type { DsBadgeVariant } from "@design-system/ui";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
    WidgetLifecycleStatus,
} from "./widget-lifecycle.model";

export function lifecycleGroupName(
    widget: WidgetLifecycleEntry,
    groups: Readonly<
        Record<string, readonly WidgetLifecycleGroup[]>
    >,
): string {
    const domainGroups = groups[widget.domainId] ?? [];
    return (
        domainGroups.find((group) => group.id === widget.widgetGroupId)?.name ??
        widget.widgetGroupId
    );
}

export function lifecycleStatusBadge(
    status: WidgetLifecycleStatus,
): DsBadgeVariant {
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

export function lifecycleReviewOverdue(
    widget: WidgetLifecycleEntry,
): boolean {
    const reviewBy = widget.lifecycle.reviewBy;
    return Boolean(
        reviewBy &&
            DateService.isBefore(reviewBy, DateService.nowISO()),
    );
}

export function lifecycleUsageLabel(widget: WidgetLifecycleEntry): string {
    if (widget.usage.renders === 0) {
        return "No recorded renders";
    }
    return `${widget.usage.renders} render${widget.usage.renders === 1 ? "" : "s"}, ${widget.usage.activeUsers} user${widget.usage.activeUsers === 1 ? "" : "s"}`;
}

export function lifecycleReadinessLabel(widget: WidgetLifecycleEntry): string {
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
