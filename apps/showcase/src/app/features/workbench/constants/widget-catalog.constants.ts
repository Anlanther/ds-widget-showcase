import type { DsCardIconTone } from "@design-system/ui";
import type { WidgetKind } from "../models/workbench.model";
import {
    WIDGET_DEFAULT_COLS,
    WIDGET_DEFAULT_ROWS,
} from "./widget-grid.constants";

export interface WidgetKindCatalogEntry {
    readonly kind: WidgetKind;
    readonly label: string;
    readonly description: string;
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly defaultName: string;
    readonly defaultDescription: string;
    readonly defaultTags: readonly string[];
    readonly defaultCols: number;
    readonly defaultRows: number;
}

const WIDGET_KIND_CATALOG: Readonly<
    Record<WidgetKind, Omit<WidgetKindCatalogEntry, "kind">>
> = {
    metrics: {
        label: "Metrics",
        description: "Headline numbers and trends for the workspace.",
        icon: "activity",
        iconTone: "primary",
        defaultName: "Workspace metrics",
        defaultDescription: "Key numbers for this workspace",
        defaultTags: ["metrics"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    team: {
        label: "Team",
        description: "People, roles, and availability.",
        icon: "users",
        iconTone: "info",
        defaultName: "Team roster",
        defaultDescription: "People and presence in this workspace",
        defaultTags: ["people", "team"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    goals: {
        label: "Goals",
        description: "Progress against objectives and targets.",
        icon: "target",
        iconTone: "success",
        defaultName: "Workspace goals",
        defaultDescription: "Progress against current objectives",
        defaultTags: ["goals"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    settings: {
        label: "Settings",
        description: "Toggles and preferences for the workspace.",
        icon: "sliders",
        iconTone: "warning",
        defaultName: "Workspace settings",
        defaultDescription: "Configure how this workspace behaves",
        defaultTags: ["settings"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    activity: {
        label: "Activity",
        description: "Recent events and audit history.",
        icon: "clock",
        iconTone: "info",
        defaultName: "Recent activity",
        defaultDescription: "Latest events across the workspace",
        defaultTags: ["activity"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    showcase: {
        label: "Component showcase",
        description: "Sampler of design system primitives.",
        icon: "grid",
        iconTone: "primary",
        defaultName: "Component sampler",
        defaultDescription: "Library primitives at the current density",
        defaultTags: ["components", "design-system"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    tokens: {
        label: "Token preview",
        description: "Active colors, typography, and elevation tokens.",
        icon: "palette",
        iconTone: "primary",
        defaultName: "Active token library",
        defaultDescription: "Colors, typography, radius, and elevation",
        defaultTags: ["tokens", "theming"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    surfaces: {
        label: "Surface lab",
        description: "Compose surface, radius, and elevation tokens.",
        icon: "layers",
        iconTone: "info",
        defaultName: "Surface lab",
        defaultDescription: "Compose surface, radius, and elevation tokens",
        defaultTags: ["surfaces", "tokens"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
    controls: {
        label: "Form controls",
        description: "Interactive form controls styled by tokens.",
        icon: "bell",
        iconTone: "info",
        defaultName: "Form controls",
        defaultDescription: "Interactive controls styled by tokens",
        defaultTags: ["controls"],
        defaultCols: WIDGET_DEFAULT_COLS,
        defaultRows: WIDGET_DEFAULT_ROWS,
    },
};

export const WIDGET_KIND_LIST: readonly WidgetKindCatalogEntry[] = (
    Object.keys(WIDGET_KIND_CATALOG) as WidgetKind[]
).map((kind) => ({
    kind,
    ...WIDGET_KIND_CATALOG[kind],
}));

export const DEFAULT_WIDGET_KIND: WidgetKind = "metrics";

export function getWidgetKindCatalogEntry(
    kind: WidgetKind,
): WidgetKindCatalogEntry {
    return WIDGET_KIND_LIST.find((entry) => entry.kind === kind) ?? WIDGET_KIND_LIST[0];
}
