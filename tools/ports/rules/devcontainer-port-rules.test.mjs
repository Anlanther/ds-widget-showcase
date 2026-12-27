import assert from "node:assert/strict";
import test from "node:test";
import {
    parseForwardedPort,
    planForwardPorts,
} from "./devcontainer-port-rules.mjs";

test("parses numeric and string forwarded port entries", () => {
    assert.equal(parseForwardedPort(4200), 4200);
    assert.equal(parseForwardedPort("4300"), 4300);
    assert.equal(parseForwardedPort("  4400  "), 4400);
    assert.equal(parseForwardedPort("localhost:4500"), 4500);
    assert.equal(parseForwardedPort("127.0.0.1:4600"), 4600);
    for (const value of ["abc", "localhost:", "", null, undefined, {}, []]) {
        assert.equal(Number.isNaN(parseForwardedPort(value)), true);
    }
});

test("plans missing forwarded ports in registry order", () => {
    const fixedEntries = [
        ["showcase", 4200],
        ["localWidgetHost", 4300],
        ["localBackend", 4400],
    ];
    assert.deepEqual(
        planForwardPorts(
            { name: "test", forwardPorts: [4300, "localhost:4400"] },
            fixedEntries,
        ),
        {
            forwardPorts: [4200, 4300, "localhost:4400"],
            changed: true,
            added: [{ name: "showcase", port: 4200 }],
        },
    );
});

test("leaves sorted forwarded ports unchanged when all required ports exist", () => {
    assert.deepEqual(
        planForwardPorts({ forwardPorts: [4200, 4300] }, [
            ["showcase", 4200],
            ["localWidgetHost", 4300],
        ]),
        {
            forwardPorts: [4200, 4300],
            changed: false,
            added: [],
        },
    );
});

test("treats a missing forwardPorts list as changed", () => {
    assert.deepEqual(
        planForwardPorts({ name: "test" }, [
            ["localWidgetHost", 4300],
            ["showcase", 4200],
        ]),
        {
            forwardPorts: [4200, 4300],
            changed: true,
            added: [
                { name: "localWidgetHost", port: 4300 },
                { name: "showcase", port: 4200 },
            ],
        },
    );
});
