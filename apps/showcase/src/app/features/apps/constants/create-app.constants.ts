import type { DsSelectOption } from "@design-system/forms";
import type { DsCardIconTone } from "@design-system/ui";

export const CREATE_APP_DEFAULT_ICON = "grid";
export const CREATE_APP_DEFAULT_ICON_TONE: DsCardIconTone = "primary";
export const APP_NAME_MAX_LENGTH = 40;
export const APP_DESCRIPTION_MAX_LENGTH = 80;

export const CREATE_APP_ICON_OPTIONS: readonly DsSelectOption[] = [
    { value: "grid", label: "Grid", icon: "grid" },
    { value: "activity", label: "Activity", icon: "activity" },
    { value: "target", label: "Target", icon: "target" },
    { value: "users", label: "Users", icon: "users" },
    { value: "sliders", label: "Sliders", icon: "sliders" },
    { value: "palette", label: "Palette", icon: "palette" },
    { value: "bell", label: "Bell", icon: "bell" },
    { value: "layers", label: "Layers", icon: "layers" },
    { value: "chart", label: "Chart", icon: "chart" },
    { value: "clock", label: "Clock", icon: "clock" },
    { value: "folder", label: "Folder", icon: "folder" },
    { value: "star", label: "Star", icon: "star" },
];

export const CREATE_APP_ICON_TONE_OPTIONS: readonly DsSelectOption[] = [
    { value: "primary", label: "Primary" },
    { value: "success", label: "Success" },
    { value: "warning", label: "Warning" },
    { value: "danger", label: "Danger" },
    { value: "info", label: "Info" },
    { value: "neutral", label: "Neutral" },
];

const APP_ICON_TONES: ReadonlySet<string> = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);

export function isAppIconTone(value: unknown): value is DsCardIconTone {
    return typeof value === "string" && APP_ICON_TONES.has(value);
}
