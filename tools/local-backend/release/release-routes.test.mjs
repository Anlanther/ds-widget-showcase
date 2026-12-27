import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "../http/http.mjs";
import { createReleaseRoutes } from "./release-routes.mjs";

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

test("release routes expose the expected methods and paths", () => {
    const routes = createReleaseRoutes({
        store: createStore(),
        requireSession: async () => createSession(),
    });
    assert.deepEqual(
        routes.map((route) => [route.method, route.path]),
        [
            ["GET", "/api/releases"],
            ["GET", "/api/releases/audit"],
            ["GET", "/api/releases/:projectId/:releaseId"],
            ["POST", "/api/releases"],
            ["GET", "/api/environments/:environment/pointers"],
            ["GET", "/api/environments/:environment/pointers/:projectId"],
            ["PUT", "/api/environments/:environment/pointers/:projectId"],
            [
                "POST",
                "/api/environments/:environment/pointers/:projectId/rollback",
            ],
            ["GET", "/api/environments/:environment/disabled-widgets"],
            [
                "PUT",
                "/api/environments/:environment/disabled-widgets/:widgetType",
            ],
            ["GET", "/api/catalogues/:environment"],
        ],
    );
    for (const route of routes) {
        assert.equal(typeof route.handler, "function");
    }
});

test("release routes require an authenticated session", async () => {
    const routes = createReleaseRoutes({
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
