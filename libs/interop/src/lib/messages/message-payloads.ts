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

export interface InteropMessagePayloadMap {
    readonly [InteropMessageType.Info]: InfoMessagePayload;
    readonly [InteropMessageType.Warning]: WarningMessagePayload;
    readonly [InteropMessageType.Alert]: AlertMessagePayload;
}
