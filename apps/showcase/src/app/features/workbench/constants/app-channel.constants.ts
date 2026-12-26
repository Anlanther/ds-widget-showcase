import type { DsSelectOption } from "@design-system/forms";
import type { DsMenuItem } from "@design-system/overlays";
import { SHARED_CHANNEL_COLORS, isSharedChannelColor } from "@interop/interop";
import type { AppChannelSelection, SharedChannelColor } from "@interop/interop";

export const APP_CHANNEL_COLOR_LABELS: Readonly<
    Record<SharedChannelColor, string>
> = {
    red: "Red",
    amber: "Amber",
    green: "Green",
    blue: "Blue",
    violet: "Violet",
};

export const APP_CHANNEL_SELECT_OPTIONS: readonly DsSelectOption[] = [
    {
        value: "private",
        label: "Private (this workspace)",
        description: "Only widgets in this workspace can communicate.",
        icon: "lock",
    },
    ...SHARED_CHANNEL_COLORS.map((color) => ({
        value: color,
        label: APP_CHANNEL_COLOR_LABELS[color],
        description: `Shared with apps on the ${color} channel.`,
        icon: "zap",
    })),
];

export const APP_CHANNEL_MENU_ITEMS: readonly DsMenuItem[] = [
    {
        id: "private",
        label: "Private (this workspace)",
        description: "Only widgets in this workspace",
        icon: "lock",
    },
    ...SHARED_CHANNEL_COLORS.map((color) => ({
        id: color,
        label: APP_CHANNEL_COLOR_LABELS[color],
        description: `Shared with apps on ${color}`,
        icon: "zap",
    })),
];

export function channelSelectionValue(selection: AppChannelSelection): string {
    return selection.kind === "private" ? "private" : selection.color;
}

export function channelSelectionFromValue(
    value: string,
): AppChannelSelection | undefined {
    if (value === "private") {
        return { kind: "private" };
    }
    if (isSharedChannelColor(value)) {
        return { kind: "shared", color: value };
    }
    return undefined;
}
