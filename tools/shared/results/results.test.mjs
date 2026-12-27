import assert from "node:assert/strict";
import test from "node:test";
import { failure } from "./results.mjs";

test("failure omits errors unless they are provided", () => {
    const result = failure(404, "Unknown project.");
    assert.deepEqual(result, {
        ok: false,
        status: 404,
        error: "Unknown project.",
    });
    assert.equal(Object.hasOwn(result, "errors"), false);
});

test("failure preserves provided error lists including empty ones", () => {
    assert.deepEqual(failure(400, "Invalid input.", []), {
        ok: false,
        status: 400,
        error: "Invalid input.",
        errors: [],
    });
    assert.deepEqual(failure(400, "Invalid input:", ["first", "second"]), {
        ok: false,
        status: 400,
        error: "Invalid input:",
        errors: ["first", "second"],
    });
});
