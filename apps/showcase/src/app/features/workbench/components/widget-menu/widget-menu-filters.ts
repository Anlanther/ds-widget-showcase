import type {
    DsChipOption,
    DsSelectOption,
} from "@design-system/forms";
import type { WidgetMenuWidget } from "../../models/widget-menu.model";
import type { WorkspaceWidget } from "../../models/workbench.model";

export interface WidgetMenuGroup {
    readonly category: string;
    readonly widgets: readonly WidgetMenuWidget[];
}

export function buildCategoryOptions(
    widgets: readonly WidgetMenuWidget[],
): readonly DsChipOption[] {
    const categories = Array.from(
        new Set(widgets.map((entry) => entry.metadata.category)),
    ).sort((first, second) => first.localeCompare(second));
    return [
        { value: "all", label: "All" },
        ...categories.map((category) => ({
            value: category,
            label: category,
        })),
    ];
}

export function buildTagOptions(
    widgets: readonly WidgetMenuWidget[],
): readonly DsSelectOption[] {
    const tags = new Map<string, string>();
    for (const entry of widgets) {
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
}

export function filterWidgets(
    widgets: readonly WidgetMenuWidget[],
    {
        query,
        categoryFilter,
        selectedTags,
    }: {
        readonly query: string;
        readonly categoryFilter: string;
        readonly selectedTags: readonly string[];
    },
): readonly WidgetMenuWidget[] {
    const term = query.trim().toLowerCase();
    return widgets
        .filter((entry) => {
            const widget = entry.metadata;
            if (
                categoryFilter !== "all" &&
                widget.category !== categoryFilter
            ) {
                return false;
            }
            if (
                selectedTags.length > 0 &&
                !selectedTags.every((selected) =>
                    widget.tags.some(
                        (tag) =>
                            tag.toLowerCase() === selected.toLowerCase(),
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
}

export function groupWidgets(
    widgets: readonly WidgetMenuWidget[],
): readonly WidgetMenuGroup[] {
    const groups = new Map<string, WidgetMenuWidget[]>();
    for (const entry of widgets) {
        const items = groups.get(entry.metadata.category) ?? [];
        items.push(entry);
        groups.set(entry.metadata.category, items);
    }
    return Array.from(groups.entries()).map(([category, groupWidgets]) => ({
        category,
        widgets: groupWidgets,
    }));
}

export function countPlacedWidgets(
    widgets: readonly WorkspaceWidget[],
): Readonly<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const widget of widgets) {
        counts[widget.type] = (counts[widget.type] ?? 0) + 1;
    }
    return counts;
}
