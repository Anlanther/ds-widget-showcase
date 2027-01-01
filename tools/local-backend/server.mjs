import { createServer } from "node:http";
import { PORTS } from "../ports/lib/ports.mjs";
import { createMockOAuth } from "./auth/oauth/mock-oauth.mjs";
import { createRequestHandler } from "./http/request-handler.mjs";
import { createStateStore } from "./state/store.mjs";

function parsePort() {
    const portArgument = process.argv.find((argument) =>
        argument.startsWith("--port="),
    );
    const raw = portArgument
        ? portArgument.slice("--port=".length)
        : (process.env["LOCAL_BACKEND_PORT"] ?? String(PORTS.localBackend));
    const port = Number(raw);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`Invalid local backend port "${raw}".`);
    }
    return port;
}

function listen(server, port) {
    return new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, "0.0.0.0", () => {
            server.off("error", reject);
            resolve();
        });
    });
}

const port = parsePort();
const store = createStateStore();
await store.load();
const oauth = createMockOAuth(store.getState());
const server = createServer(createRequestHandler(store, oauth));

await listen(server, port);

console.log(
    `[local-backend] Mock backend listening at http://localhost:${port}`,
);
console.log(`[local-backend] State file: ${store.filePath}`);
