import assert from "node:assert/strict";
import test from "node:test";
import { PORTS } from "../ports/lib/ports.mjs";
import { resolveGatewayPort } from "./server.mjs";

test("resolves the gateway port from flag, environment or default", () => {
    assert.equal(resolveGatewayPort(["--port=4500"], {}), 4500);
    assert.equal(
        resolveGatewayPort([], { LOCAL_WIDGET_HOST_PORT: "4600" }),
        4600,
    );
    assert.equal(
        resolveGatewayPort(["--port=4500"], {
            LOCAL_WIDGET_HOST_PORT: "4600",
        }),
        4500,
    );
    assert.equal(resolveGatewayPort([], {}), PORTS.localWidgetHost);
});

test("rejects invalid gateway ports with the existing message", () => {
    const cases = [
        { argv: ["--port=0"], environment: {}, raw: "0" },
        { argv: ["--port=65536"], environment: {}, raw: "65536" },
        { argv: ["--port=abc"], environment: {}, raw: "abc" },
        { argv: ["--port="], environment: {}, raw: "" },
        {
            argv: [],
            environment: { LOCAL_WIDGET_HOST_PORT: "not-a-port" },
            raw: "not-a-port",
        },
    ];
    for (const { argv, environment, raw } of cases) {
        assert.throws(
            () => resolveGatewayPort(argv, environment),
            (error) =>
                error instanceof Error &&
                error.message === `Invalid local widget host port "${raw}".`,
        );
    }
});
