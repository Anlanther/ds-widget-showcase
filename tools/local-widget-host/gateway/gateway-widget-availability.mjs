import { createConnection } from "node:net";

const AVAILABILITY_TIMEOUT_MS = 250;

export function probeWidgetPort(port) {
    return new Promise((resolve) => {
        let settled = false;
        const socket = createConnection({ host: "127.0.0.1", port });
        const finish = (available) => {
            if (settled) {
                return;
            }
            settled = true;
            socket.destroy();
            resolve(available);
        };
        socket.setTimeout(AVAILABILITY_TIMEOUT_MS, () => finish(false));
        socket.once("connect", () => finish(true));
        socket.once("error", () => finish(false));
    });
}

export function mapWidgetAvailability(widgets) {
    return Promise.all(
        widgets.map(async (widget) => ({
            ...widget,
            available: await probeWidgetPort(widget.port),
        })),
    );
}
