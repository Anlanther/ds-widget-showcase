import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import { mapWidgetAvailability } from "./gateway-widget-availability.mjs";

function reserveClosedPort() {
    return new Promise((resolve, reject) => {
        const server = createServer();
        server.once("error", reject);
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address();
            server.close((error) => (error ? reject(error) : resolve(port)));
        });
    });
}

test("maps widget availability by probing dev server ports", async () => {
    const server = createServer();
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const openPort = server.address().port;
    const closedPort = await reserveClosedPort();
    try {
        const availability = await mapWidgetAvailability([
            { container: "widgets_open", port: openPort, extra: "kept" },
            { container: "widgets_closed", port: closedPort },
        ]);
        assert.deepEqual(availability, [
            {
                container: "widgets_open",
                port: openPort,
                extra: "kept",
                available: true,
            },
            {
                container: "widgets_closed",
                port: closedPort,
                available: false,
            },
        ]);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});
