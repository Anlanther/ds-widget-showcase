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
    [InteropMessageType.ResearchInstrumentSelected]: {
        type: InteropMessageType.ResearchInstrumentSelected,
        label: "Instrument selected",
        description:
            "Selects a research instrument identifier for subscribers to resolve.",
        icon: "search",
        severity: "info",
    },
};
