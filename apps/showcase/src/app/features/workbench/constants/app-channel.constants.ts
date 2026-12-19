import type { DsSelectOption } from "@design-system/forms";
import type { DsMenuItem } from "@design-system/overlays";
import {
    SHARED_CHANNEL_COLORS,
    isSharedChannelColor,
} from "@shared-state/shared-state";
import type {
    AppChannelSelection,
    SharedChannelColor,
} from "@shared-state/shared-state";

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
        label: "Private (this app)",
        description: "Only widgets in this app can communicate.",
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
        label: "Private (this app)",
        description: "Only widgets in this app",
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
