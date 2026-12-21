export const SHARED_CHANNEL_COLORS = [
    "red",
    "amber",
    "green",
    "blue",
    "violet",
] as const;

export type SharedChannelColor = (typeof SHARED_CHANNEL_COLORS)[number];

/**
 * Per-app channel selection. `private` always resolves to the owning app's own
 * channel, never to a shared channel key.
 */
export type AppChannelSelection =
    | { readonly kind: "private" }
    | { readonly kind: "shared"; readonly color: SharedChannelColor };

export const PRIVATE_APP_CHANNEL: AppChannelSelection = { kind: "private" };

export function isSharedChannelColor(
    value: unknown,
): value is SharedChannelColor {
    return (
        typeof value === "string" &&
        SHARED_CHANNEL_COLORS.includes(value as SharedChannelColor)
    );
}

export function isAppChannelSelection(
    value: unknown,
): value is AppChannelSelection {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const candidate = value as Record<string, unknown>;
    if (candidate["kind"] === "private") {
        return true;
    }
    return (
        candidate["kind"] === "shared" &&
        isSharedChannelColor(candidate["color"])
    );
}

/**
 * Resolves a per-app selection into the runtime channel key used by the bus.
 * Private channels always include the app ID so two apps never share one.
 */
export function resolveAppChannelKey(
    appId: string,
    selection: AppChannelSelection,
): string {
    return selection.kind === "private"
        ? `private:${appId}`
        : `shared:${selection.color}`;
}

export function appChannelSelectionLabel(
    selection: AppChannelSelection,
): string {
    return selection.kind === "private"
        ? "Private (this app)"
        : `${selection.color.charAt(0).toUpperCase()}${selection.color.slice(1)}`;
}
