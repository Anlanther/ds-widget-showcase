import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const portsPath = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "ports.json",
);
const config = JSON.parse(readFileSync(portsPath, "utf-8"));

export const FIXED_PORTS = Object.freeze(
    Object.fromEntries(
        Object.entries(config).filter(
            ([key, value]) => key !== "widgets" && typeof value === "number",
        ),
    ),
);

export const PORTS = Object.freeze({
    ...FIXED_PORTS,
    widgetStart: config.widgets.start,
    widgetEnd: config.widgets.end,
});

export const RESERVED_PORTS = Object.freeze(Object.values(FIXED_PORTS));

export function isWidgetPort(port) {
    return (
        Number.isInteger(port) &&
        port >= PORTS.widgetStart &&
        port <= PORTS.widgetEnd
    );
}

export function isReservedPort(port) {
    return RESERVED_PORTS.includes(port);
}

export function allocateWidgetPort(usedPorts) {
    const used = new Set(usedPorts);
    for (let port = PORTS.widgetStart; port <= PORTS.widgetEnd; port += 1) {
        if (!used.has(port) && !isReservedPort(port)) {
            return port;
        }
    }
    throw new Error(
        `No free widget port in range ${PORTS.widgetStart}-${PORTS.widgetEnd}.`,
    );
}
