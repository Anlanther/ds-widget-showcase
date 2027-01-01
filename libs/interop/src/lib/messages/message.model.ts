import type { InteropMessagePayloadMap } from "./message-payloads";
import { InteropMessageType } from "./message-type";

export interface InteropMessageSender {
    readonly appId: string;
    readonly workspaceId: string;
    readonly widgetId: string;
}

export type InteropMessage<
    TType extends InteropMessageType = InteropMessageType,
> = {
    readonly [TKey in TType]: {
        readonly type: TKey;
        readonly payload: InteropMessagePayloadMap[TKey];
    };
}[TType];

export type InteropMessageEnvelope<
    TType extends InteropMessageType = InteropMessageType,
> = {
    readonly [TKey in TType]: {
        readonly type: TKey;
        readonly payload: InteropMessagePayloadMap[TKey];
        readonly sender: InteropMessageSender;
        readonly sentAt: number;
    };
}[TType];

export interface InteropSubscriptionOptions {
    /** Deliver messages published by the same widget instance. Defaults to false. */
    readonly includeSelf?: boolean;
}

export interface InteropSubscription {
    unsubscribe(): void;
}

export function createInteropMessage<TType extends InteropMessageType>(
    type: TType,
    payload: InteropMessagePayloadMap[TType],
): InteropMessage<TType> {
    return { type, payload } as InteropMessage<TType>;
}

export function interopMessageText(
    message: InteropMessage | InteropMessageEnvelope,
): string {
    switch (message.type) {
        case InteropMessageType.Info:
        case InteropMessageType.Warning:
        case InteropMessageType.Alert:
            return message.payload.text;
        case InteropMessageType.CoreDemo:
            return message.payload.detail;
        case InteropMessageType.ConfigEndpoint:
            return message.payload.url;
    }
}
