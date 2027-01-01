import type {
    DsChipListValue,
    DsChipOption,
    DsSelectOption,
    DsSelectValue,
} from "@design-system/forms";
import type { WidgetMenuWidget } from "../../../models/widget-menu.model";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import { WIDGET_MENU_ALL_CATEGORY } from "../constants/widget-menu.constants";

export interface WidgetMenuGroup {
    readonly id: string;
    readonly label: string;
    readonly widgets: readonly WidgetMenuWidget[];
}

export function buildCategoryOptions(
    widgets: readonly WidgetMenuWidget[],
): readonly DsChipOption[] {
    const categories = Array.from(
        new Set(widgets.map((entry) => entry.metadata.category)),
    ).sort((first, second) => first.localeCompare(second));
    return [
        { value: WIDGET_MENU_ALL_CATEGORY, label: "All" },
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
                categoryFilter !== WIDGET_MENU_ALL_CATEGORY &&
                widget.category !== categoryFilter
            ) {
                return false;
            }
            if (
                selectedTags.length > 0 &&
                !selectedTags.every((selected) =>
                    widget.tags.some(
                        (tag) => tag.toLowerCase() === selected.toLowerCase(),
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
                entry.widgetGroupName ?? "",
            ]
                .join(" ")
                .toLowerCase();
            return index.includes(term);
        })
        .sort(
            (first, second) =>
                first.metadata.category.localeCompare(
                    second.metadata.category,
                ) || first.metadata.name.localeCompare(second.metadata.name),
        );
}

function groupKeyFor(entry: WidgetMenuWidget): {
    readonly id: string;
    readonly label: string;
} {
    if (entry.widgetGroupId) {
        return {
            id: `group:${entry.domainId ?? ""}:${entry.widgetGroupId}`,
            label: entry.widgetGroupName ?? entry.widgetGroupId,
        };
    }
    return {
        id: `category:${entry.metadata.category}`,
        label: entry.metadata.category,
    };
}

export function groupWidgets(
    widgets: readonly WidgetMenuWidget[],
): readonly WidgetMenuGroup[] {
    const groups = new Map<
        string,
        { id: string; label: string; widgets: WidgetMenuWidget[] }
    >();
    for (const entry of widgets) {
        const { id, label } = groupKeyFor(entry);
        const group = groups.get(id) ?? { id, label, widgets: [] };
        group.widgets.push(entry);
        groups.set(id, group);
    }
    return Array.from(groups.values())
        .map((group) => ({
            ...group,
            widgets: [...group.widgets].sort((first, second) =>
                first.metadata.name.localeCompare(second.metadata.name),
            ),
        }))
        .sort(
            (first, second) =>
                first.label.localeCompare(second.label) ||
                first.id.localeCompare(second.id),
        );
}

export function categoryFilterFromValue(value: DsChipListValue): string {
    return typeof value === "string" ? value : WIDGET_MENU_ALL_CATEGORY;
}

export function normalizeTagFilter(value: DsSelectValue): readonly string[] {
    if (Array.isArray(value)) {
        return [...value];
    }
    return typeof value === "string" && value.length > 0 ? [value] : [];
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
