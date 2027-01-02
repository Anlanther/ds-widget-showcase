export enum InteropMessageType {
    Info = "message.info",
    Warning = "message.warning",
    Alert = "message.alert",
    CoreDemo = "core.demo.v1",
    ConfigEndpoint = "core.config-endpoint.v1",
}

export type TextInteropMessageType =
    | InteropMessageType.Info
    | InteropMessageType.Warning
    | InteropMessageType.Alert;

export const INTEROP_TEXT_MESSAGE_TYPES: readonly TextInteropMessageType[] = [
    InteropMessageType.Info,
    InteropMessageType.Warning,
    InteropMessageType.Alert,
];

export const INTEROP_MESSAGE_TYPES: readonly InteropMessageType[] = [
    InteropMessageType.Info,
    InteropMessageType.Warning,
    InteropMessageType.Alert,
    InteropMessageType.CoreDemo,
    InteropMessageType.ConfigEndpoint,
];

export function isInteropMessageType(
    value: unknown,
): value is InteropMessageType {
    return (
        typeof value === "string" &&
        INTEROP_MESSAGE_TYPES.includes(value as InteropMessageType)
    );
}

export function isTextInteropMessageType(
    value: unknown,
): value is TextInteropMessageType {
    return (
        typeof value === "string" &&
        INTEROP_TEXT_MESSAGE_TYPES.includes(value as TextInteropMessageType)
    );
}
