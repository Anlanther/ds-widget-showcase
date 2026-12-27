import assert from "node:assert/strict";
import test from "node:test";
import { parseReleaseArguments } from "./publish-release-options.mjs";

test("parseReleaseArguments returns defaults and parses flags and values", () => {
    assert.deepEqual(parseReleaseArguments([]), {
        descriptor: null,
        project: null,
        version: null,
        releaseId: null,
        commit: null,
        evidence: [],
        writeDescriptor: false,
        verifyOnly: false,
        registryRoot: null,
        buildRoot: null,
    });

    assert.deepEqual(
        parseReleaseArguments([
            "--descriptor",
            "configuration/releases/x.json",
            "--release-id",
            "custom-1.0.0",
            "--write-descriptor",
            "--verify-only",
            "--registry-root",
            "tmp/registry",
            "--build-root",
            "tmp/build",
        ]),
        {
            descriptor: "configuration/releases/x.json",
            project: null,
            version: null,
            releaseId: "custom-1.0.0",
            commit: null,
            evidence: [],
            writeDescriptor: true,
            verifyOnly: true,
            registryRoot: "tmp/registry",
            buildRoot: "tmp/build",
        },
    );
});

test("parseReleaseArguments appends repeated evidence tokens without comma splitting", () => {
    const options = parseReleaseArguments([
        "--evidence",
        "tests/a.spec.ts|npm run a",
        "--evidence",
        "tests/b.spec.ts|npm run b -- --arg=1",
    ]);
    assert.deepEqual(options.evidence, [
        "tests/a.spec.ts|npm run a",
        "tests/b.spec.ts|npm run b -- --arg=1",
    ]);
});

test("parseReleaseArguments rejects inline values and unknown arguments", () => {
    assert.throws(
        () =>
            parseReleaseArguments([
                "--descriptor=configuration/releases/x.json",
            ]),
        /Unknown argument "--descriptor=configuration\/releases\/x\.json"\./,
    );
    assert.throws(
        () => parseReleaseArguments(["--bogus"]),
        /Unknown argument "--bogus"\./,
    );
    assert.throws(
        () => parseReleaseArguments(["positional"]),
        /Unknown argument "positional"\./,
    );
});

test("parseReleaseArguments allows a missing string option value", () => {
    const options = parseReleaseArguments(["--descriptor"]);
    assert.equal(options.descriptor, undefined);
});
