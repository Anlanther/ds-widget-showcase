import assert from "node:assert/strict";
import test from "node:test";
import {
    validateCapabilities,
    validateHostCompatibility,
} from "./widget-compatibility-rules.mjs";

const HOST_PROFILE = {
    hostContractVersion: "1.0.0",
    singletons: {
        "@angular/core": "22.0.0",
        "@angular/router": "22.0.0",
    },
};

test("validates publishes and subscribes capability arrays", () => {
    assert.deepEqual(
        validateCapabilities({ publishes: ["a.v1"], subscribes: [] }),
        [],
    );
    assert.deepEqual(
        validateCapabilities({ publishes: "a.v1", subscribes: [""] }),
        [
            "publishes must be an array of message wire values.",
            "subscribes must be an array of message wire values.",
        ],
    );
});

test("validates host contract ranges and singleton compatibility", () => {
    assert.deepEqual(
        validateHostCompatibility(
            {
                hostContractRange: "^1.0.0",
                requiredSingletons: { "@angular/core": "^22.0.0" },
            },
            HOST_PROFILE,
        ),
        [],
    );
    assert.deepEqual(
        validateHostCompatibility(
            { hostContractRange: "bad", requiredSingletons: {} },
            HOST_PROFILE,
        ),
        [
            "hostContractRange must declare a valid semver range.",
            "requiredSingletons must map shared runtime packages to semver ranges.",
        ],
    );
    assert.deepEqual(
        validateHostCompatibility(
            {
                hostContractRange: "^2.0.0",
                requiredSingletons: {
                    "@angular/core": "bad-range",
                    "unknown-package": "^1.0.0",
                    "@angular/router": "~21.0.0",
                },
            },
            HOST_PROFILE,
        ),
        [
            'hostContractRange "^2.0.0" does not support host contract "1.0.0".',
            "requiredSingletons.@angular/core must declare a valid semver range.",
            "requiredSingletons.unknown-package is not provided by the host runtime profile.",
            'requiredSingletons.@angular/router requires "~21.0.0", but the host provides "22.0.0".',
        ],
    );
    assert.deepEqual(
        validateHostCompatibility(
            { hostContractRange: "^1.0.0", requiredSingletons: {} },
            undefined,
        ),
        [
            "requiredSingletons must map shared runtime packages to semver ranges.",
        ],
    );
});
