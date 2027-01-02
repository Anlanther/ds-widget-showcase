import { InteropMessageType } from "./message-type";

export type InteropMessageSeverity = "info" | "warning" | "danger";

export interface InteropMessageDefinition<
    TType extends InteropMessageType = InteropMessageType,
> {
    readonly type: TType;
    readonly label: string;
    readonly description: string;
    readonly icon: string;
    readonly severity: InteropMessageSeverity;
}

export const INTEROP_MESSAGE_CATALOG: {
    readonly [TType in InteropMessageType]: InteropMessageDefinition<TType>;
} = {
    [InteropMessageType.Info]: {
        type: InteropMessageType.Info,
        label: "Info",
        description: "General information for subscribers.",
        icon: "info",
        severity: "info",
    },
    [InteropMessageType.Warning]: {
        type: InteropMessageType.Warning,
        label: "Warning",
        description: "Something subscribers should review.",
        icon: "alert-triangle",
        severity: "warning",
    },
    [InteropMessageType.Alert]: {
        type: InteropMessageType.Alert,
        label: "Alert",
        description: "Urgent message for subscribers.",
        icon: "bell",
        severity: "danger",
    },
    [InteropMessageType.CoreDemo]: {
        type: InteropMessageType.CoreDemo,
        label: "Core demo",
        description:
            "Structured core demo message for reference and messaging inspection.",
        icon: "sparkles",
        severity: "info",
    },
    [InteropMessageType.ConfigEndpoint]: {
        type: InteropMessageType.ConfigEndpoint,
        label: "Config endpoint",
        description: "Requests a config-driven widget to load an endpoint URL.",
        icon: "link",
        severity: "info",
    },
};
