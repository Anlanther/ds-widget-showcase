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

export interface ConfigEndpointPayload {
    readonly url: string;
}

export function isConfigEndpointPayload(
    value: unknown,
): value is ConfigEndpointPayload {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value["url"] === "string" && value["url"].trim().length > 0;
}

export type CoreDemoSource = "grid-demo" | "chart-demo";

export interface CoreDemoPayload {
    readonly source: CoreDemoSource;
    readonly topic: string;
    readonly detail: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCoreDemoSource(value: unknown): value is CoreDemoSource {
    return value === "grid-demo" || value === "chart-demo";
}

export function isCoreDemoPayload(value: unknown): value is CoreDemoPayload {
    if (!isRecord(value)) {
        return false;
    }
    return (
        isCoreDemoSource(value["source"]) &&
        typeof value["topic"] === "string" &&
        value["topic"].trim().length > 0 &&
        typeof value["detail"] === "string" &&
        value["detail"].trim().length > 0
    );
}

export interface InteropMessagePayloadMap {
    readonly [InteropMessageType.Info]: InfoMessagePayload;
    readonly [InteropMessageType.Warning]: WarningMessagePayload;
    readonly [InteropMessageType.Alert]: AlertMessagePayload;
    readonly [InteropMessageType.CoreDemo]: CoreDemoPayload;
    readonly [InteropMessageType.ConfigEndpoint]: ConfigEndpointPayload;
}
