import type { InteropMessageType } from "./message-type";

export interface InfoMessagePayload {
    readonly text: string;
}

export interface WarningMessagePayload {
    readonly text: string;
}

export interface AlertMessagePayload {
    readonly text: string;
}

export type ResearchInstrumentScheme = "showcase-fixture";

export interface ResearchInstrumentSelectedPayload {
    readonly scheme: ResearchInstrumentScheme;
    readonly instrumentId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isResearchInstrumentSelectedPayload(
    value: unknown,
): value is ResearchInstrumentSelectedPayload {
    if (!isRecord(value)) {
        return false;
    }
    return (
        value["scheme"] === "showcase-fixture" &&
        typeof value["instrumentId"] === "string" &&
        value["instrumentId"].trim().length > 0
    );
}

export interface InteropMessagePayloadMap {
    readonly [InteropMessageType.Info]: InfoMessagePayload;
    readonly [InteropMessageType.Warning]: WarningMessagePayload;
    readonly [InteropMessageType.Alert]: AlertMessagePayload;
    readonly [InteropMessageType.ResearchInstrumentSelected]: ResearchInstrumentSelectedPayload;
}
