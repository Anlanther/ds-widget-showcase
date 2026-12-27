import assert from "node:assert/strict";
import test from "node:test";
import { createCompositionRoutes } from "./composition-routes.mjs";
import { HttpError } from "../http/http.mjs";

function createSession() {
    return { user: { id: "tester" }, teams: [], access: {} };
}

function createStore() {
    return {
        async save(state) {
            this.state = state;
        },
    };
}

function createRequest(method) {
    return { method, url: "/", headers: {} };
}

function createResponse() {
    return {
        writeHead(statusCode, headers) {
            this.statusCode = statusCode;
            this.headers = headers;
            return this;
        },
        end(body) {
            this.body = body;
        },
    };
}

test("composition routes expose the expected methods and paths", () => {
    const routes = createCompositionRoutes({
        store: createStore(),
        requireSession: async () => createSession(),
    });
    assert.deepEqual(
        routes.map((route) => [route.method, route.path]),
        [
            ["GET", "/api/compositions"],
            ["GET", "/api/compositions/:workflowId"],
            ["GET", "/api/compositions/:workflowId/export"],
            ["PUT", "/api/compositions/:workflowId"],
            ["POST", "/api/compositions/import"],
            ["GET", "/api/environments/:environment/compositions"],
            ["PUT", "/api/environments/:environment/compositions/:workflowId"],
            ["GET", "/api/catalogues/:environment/search"],
        ],
    );
    for (const route of routes) {
        assert.equal(typeof route.handler, "function");
    }
});

test("composition routes require an authenticated session", async () => {
    const routes = createCompositionRoutes({
        store: createStore(),
        requireSession: async () => {
            throw new HttpError(401, "Not authenticated.");
        },
    });
    for (const route of routes) {
        await assert.rejects(
            route.handler({
                req: createRequest(route.method),
                res: createResponse(),
                state: {},
                params: {},
            }),
            (error) =>
                error instanceof HttpError &&
                error.status === 401 &&
                error.message === "Not authenticated.",
        );
    }
});
