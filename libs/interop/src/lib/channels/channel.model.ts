export const SHARED_CHANNEL_COLORS = [
    "red",
    "amber",
    "green",
    "blue",
    "violet",
] as const;

export type SharedChannelColor = (typeof SHARED_CHANNEL_COLORS)[number];

/**
 * Per-app channel selection. `private` resolves inside the owning app and
 * workspace, never to a shared channel key.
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
 * Private channels include the app and workspace IDs so neither another app nor
 * another workspace in the same app can receive private messages.
 */
export function resolveAppChannelKey(
    appId: string,
    selection: AppChannelSelection,
    workspaceId?: string,
): string {
    if (selection.kind === "shared") {
        return `shared:${selection.color}`;
    }
    return workspaceId ? `private:${appId}:${workspaceId}` : `private:${appId}`;
}

export function appChannelSelectionLabel(
    selection: AppChannelSelection,
): string {
    return selection.kind === "private"
        ? "Private (this workspace)"
        : `${selection.color.charAt(0).toUpperCase()}${selection.color.slice(1)}`;
}
