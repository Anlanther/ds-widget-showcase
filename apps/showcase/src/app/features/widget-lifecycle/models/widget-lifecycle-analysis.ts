import { normalizeLifecycleFilter } from "./widget-lifecycle-filters";
import type { WidgetLifecycleEntry } from "./widget-lifecycle.model";

export interface ConsolidationCandidate {
    readonly widget: WidgetLifecycleEntry;
    readonly score: number;
    readonly reasons: readonly string[];
}

function sharedValues(
    first: readonly string[],
    second: readonly string[],
): readonly string[] {
    const secondSet = new Set(second.map(normalizeLifecycleFilter));
    return first.filter((value) =>
        secondSet.has(normalizeLifecycleFilter(value)),
    );
}

export function consolidationCandidates(
    widgets: readonly WidgetLifecycleEntry[],
    selected: WidgetLifecycleEntry | undefined,
): readonly ConsolidationCandidate[] {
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
    return widgets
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
}
