import {
    isInteropMessageType,
    type InteropMessageSender,
    type InteropMessageType,
} from "@interop/interop";
import {
    RECEIVE_MESSAGE_HISTORY_LIMIT,
    RECEIVE_MESSAGE_STATE_SCHEMA_VERSION,
} from "../constants/receive-message.constants";
import type {
    ReceivedWidgetMessage,
    ReceiveMessageState,
} from "../models/receive-message.model";

export function parseReceiveMessageState(
    value: unknown,
    schemaVersion: number,
): ReceiveMessageState | undefined {
    if (schemaVersion !== RECEIVE_MESSAGE_STATE_SCHEMA_VERSION) {
        return undefined;
    }
    if (!isRecord(value)) {
        return undefined;
    }
    const rawTypes = value["subscribedTypes"];
    const rawMessages = value["messages"];
    if (!Array.isArray(rawTypes) || !Array.isArray(rawMessages)) {
        return undefined;
    }
    if (!rawTypes.every(isInteropMessageType)) {
        return undefined;
    }
    const subscribedTypes = Array.from(
        new Set(rawTypes),
    ) as readonly InteropMessageType[];
    const messages: ReceivedWidgetMessage[] = [];
    for (const rawMessage of rawMessages) {
        const message = parseReceivedWidgetMessage(rawMessage);
        if (!message) {
            continue;
        }
        messages.push(message);
        if (messages.length >= RECEIVE_MESSAGE_HISTORY_LIMIT) {
            break;
        }
    }
    return { subscribedTypes, messages };
}

export function nextReceiveMessageId(
    messages: readonly ReceivedWidgetMessage[],
): number {
    return messages.reduce((max, message) => Math.max(max, message.id), 0) + 1;
}

function parseReceivedWidgetMessage(
    value: unknown,
): ReceivedWidgetMessage | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const id = value["id"];
    const type = value["type"];
    const text = value["text"];
    const sender = parseSender(value["sender"]);
    const sentAt = value["sentAt"];
    if (
        typeof id !== "number" ||
        !Number.isFinite(id) ||
        !isInteropMessageType(type) ||
        typeof text !== "string" ||
        !sender ||
        typeof sentAt !== "number" ||
        !Number.isFinite(sentAt)
    ) {
        return undefined;
    }
    return { id, type, text, sender, sentAt };
}

function parseSender(value: unknown): InteropMessageSender | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const appId = value["appId"];
    const workspaceId = value["workspaceId"];
    const widgetId = value["widgetId"];
    if (
        typeof appId !== "string" ||
        typeof workspaceId !== "string" ||
        typeof widgetId !== "string"
    ) {
        return undefined;
    }
    return { appId, workspaceId, widgetId };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
