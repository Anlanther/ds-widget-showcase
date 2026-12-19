import { readFileSync } from "node:fs";
import * as path from "node:path";

interface PortsConfig {
    readonly showcase: number;
    readonly widgets: {
        readonly start: number;
        readonly end: number;
    };
    readonly localWidgetHost: number;
    readonly localBackend: number;
    readonly storybook: number;
    readonly nxGraph: number;
}

const config = JSON.parse(
    readFileSync(path.join(__dirname, "ports.json"), "utf-8"),
) as PortsConfig;

export const SHOWCASE_PORT = config.showcase;
export const WIDGET_PORT_START = config.widgets.start;
export const WIDGET_PORT_END = config.widgets.end;
export const LOCAL_WIDGET_HOST_PORT = config.localWidgetHost;
export const LOCAL_BACKEND_PORT = config.localBackend;
export const STORYBOOK_PORT = config.storybook;
export const NX_GRAPH_PORT = config.nxGraph;

export const RESERVED_PORTS: readonly number[] = Object.freeze(
    Object.entries(config)
        .filter(
            ([key, value]) => key !== "widgets" && typeof value === "number",
        )
        .map(([, value]) => value as number),
);

export function isWidgetPort(port: number): boolean {
    return (
        Number.isInteger(port) &&
        port >= WIDGET_PORT_START &&
        port <= WIDGET_PORT_END
    );
}

export function isReservedPort(port: number): boolean {
    return RESERVED_PORTS.includes(port);
}

export function allocateWidgetPort(usedPorts: readonly number[]): number {
    const used = new Set(usedPorts);
    for (let port = WIDGET_PORT_START; port <= WIDGET_PORT_END; port += 1) {
        if (!used.has(port) && !isReservedPort(port)) {
            return port;
        }
    }
    throw new Error(
        `No free widget port in range ${WIDGET_PORT_START}-${WIDGET_PORT_END}.`,
    );
}
