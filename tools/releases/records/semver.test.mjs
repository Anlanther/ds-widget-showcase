import assert from "node:assert/strict";
import test from "node:test";
import { satisfyVersion } from "./semver.mjs";

test("semver ranges gate host contract and singleton compatibility", () => {
    assert.equal(satisfyVersion("22.3.4", "~22.3.0"), true);
    assert.equal(satisfyVersion("23.0.0", "~22.3.0"), false);
    assert.equal(satisfyVersion("1.4.0", "^1.0.0"), true);
    assert.equal(satisfyVersion("2.0.0", "^1.0.0"), false);
    assert.equal(satisfyVersion("0.0.0", "^0.0.0"), true);
    assert.equal(satisfyVersion("0.0.1", "^0.0.0"), false);
    assert.equal(satisfyVersion("1.2.0", ">=1.0.0 <2.0.0"), true);
});
