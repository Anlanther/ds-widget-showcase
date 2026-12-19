import type { DsSelectOption } from "@design-system/forms";
import type { DsBadgeVariant } from "@design-system/ui";

export const WORKSPACE_DEFAULT_ICON = "layers";
export const WORKSPACE_DEFAULT_BADGE_VARIANT: DsBadgeVariant = "neutral";

export const WORKSPACE_ICON_OPTIONS: readonly DsSelectOption[] = [
    { value: "layers", label: "Layers", icon: "layers" },
    { value: "sparkles", label: "Sparkles", icon: "sparkles" },
    { value: "home", label: "Home", icon: "home" },
    { value: "folder", label: "Folder", icon: "folder" },
    { value: "chart", label: "Chart", icon: "chart" },
    { value: "palette", label: "Palette", icon: "palette" },
    { value: "users", label: "Users", icon: "users" },
    { value: "shield", label: "Shield", icon: "shield" },
    { value: "grid", label: "Grid", icon: "grid" },
    { value: "activity", label: "Activity", icon: "activity" },
    { value: "target", label: "Target", icon: "target" },
    { value: "bell", label: "Bell", icon: "bell" },
    { value: "clock", label: "Clock", icon: "clock" },
    { value: "calendar", label: "Calendar", icon: "calendar" },
    { value: "database", label: "Database", icon: "database" },
    { value: "settings", label: "Settings", icon: "settings" },
    { value: "inbox", label: "Inbox", icon: "inbox" },
    { value: "tag", label: "Tag", icon: "tag" },
    { value: "star", label: "Star", icon: "star" },
    { value: "code", label: "Code", icon: "code" },
];

export const WORKSPACE_BADGE_VARIANT_OPTIONS: readonly DsSelectOption[] = [
    { value: "neutral", label: "Neutral" },
    { value: "primary", label: "Primary" },
    { value: "success", label: "Success" },
    { value: "warning", label: "Warning" },
    { value: "danger", label: "Danger" },
    { value: "info", label: "Info" },
    { value: "outline", label: "Outline" },
];

const WORKSPACE_BADGE_VARIANTS: ReadonlySet<string> = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);

export function isWorkspaceBadgeVariant(
    value: unknown,
): value is DsBadgeVariant {
    return typeof value === "string" && WORKSPACE_BADGE_VARIANTS.has(value);
}
