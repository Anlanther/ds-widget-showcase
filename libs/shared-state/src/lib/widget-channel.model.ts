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

export interface WidgetMessageSender {
    readonly appId: string;
    readonly workspaceId: string;
    readonly widgetId: string;
}

export const WIDGET_MESSAGE_TYPES = [
    "message.info",
    "message.warning",
    "message.alert",
] as const;

export type WidgetMessageType = (typeof WIDGET_MESSAGE_TYPES)[number];

export interface WidgetMessagePayloadMap {
    readonly "message.info": { readonly text: string };
    readonly "message.warning": { readonly text: string };
    readonly "message.alert": { readonly text: string };
}

export type WidgetMessage<TType extends WidgetMessageType = WidgetMessageType> =
    {
        [T in TType]: {
            readonly type: T;
            readonly payload: WidgetMessagePayloadMap[T];
        };
    }[TType];

export type WidgetMessageEnvelope<
    TType extends WidgetMessageType = WidgetMessageType,
> = {
    [T in TType]: {
        readonly type: T;
        readonly payload: WidgetMessagePayloadMap[T];
        readonly sender: WidgetMessageSender;
        readonly sentAt: number;
    };
}[TType];

export interface WidgetSubscriptionOptions {
    /** Deliver messages published by the same widget instance. Defaults to false. */
    readonly includeSelf?: boolean;
}

export interface WidgetMessageSubscription {
    unsubscribe(): void;
}

export function isWidgetMessageType(
    value: unknown,
): value is WidgetMessageType {
    return (
        typeof value === "string" &&
        WIDGET_MESSAGE_TYPES.includes(value as WidgetMessageType)
    );
}
