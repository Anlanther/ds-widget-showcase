import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const config = JSON.parse(
    readFileSync(
        path.join(
            path.dirname(fileURLToPath(import.meta.url)),
            "..",
            "ports.json",
        ),
        "utf-8",
    ),
);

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

export const SHOWCASE_PORT = FIXED_PORTS.showcase;

const RESERVED_PORTS = new Set(Object.values(FIXED_PORTS));

export function isWidgetPort(port) {
    return (
        Number.isInteger(port) &&
        port >= PORTS.widgetStart &&
        port <= PORTS.widgetEnd
    );
}

export function isReservedPort(port) {
    return RESERVED_PORTS.has(port);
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
