export enum InteropMessageType {
    Info = "message.info",
    Warning = "message.warning",
    Alert = "message.alert",
}

export const INTEROP_MESSAGE_TYPES: readonly InteropMessageType[] = [
    InteropMessageType.Info,
    InteropMessageType.Warning,
    InteropMessageType.Alert,
];

export function isInteropMessageType(
    value: unknown,
): value is InteropMessageType {
    return (
        typeof value === "string" &&
        INTEROP_MESSAGE_TYPES.includes(value as InteropMessageType)
    );
}
