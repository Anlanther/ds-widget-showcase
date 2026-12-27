import assert from "node:assert/strict";
import test from "node:test";
import {
    findReleaseDescriptor,
    validatePointerFixture,
    validateReleaseCompatibility,
    validateReleaseDescriptor,
    validateTestEvidence,
    validateWidgetReleaseEntry,
} from "./release-validation.mjs";
import { validationContext } from "./state/release-test-helpers.mjs";

test("validates descriptor, entry, evidence and pointer fixture shapes", () => {
    assert.deepEqual(validateReleaseDescriptor(null), [
        "Release descriptor must be a JSON object.",
    ]);
    assert.deepEqual(validateWidgetReleaseEntry(null), [
        "Widget release entry must be a JSON object.",
    ]);
    assert.deepEqual(validateTestEvidence(undefined, {}), [
        "testEvidence must be a non-empty array of passed test evidence.",
    ]);
    assert.deepEqual(validatePointerFixture(null), [
        "Release pointer fixture must be a JSON object.",
    ]);
    const { options } = validationContext();
    assert.deepEqual(
        validateReleaseDescriptor(
            {
                schemaVersion: 2,
                projectId: "Bad_Project",
                releaseId: "Bad Release",
                buildCommit: "xyz",
                testEvidence: "bad",
                widgets: "bad",
            },
            { fileName: "other.json", ...options },
        ),
        [
            "schemaVersion must be 1.",
            "projectId must be a kebab-case string.",
            "releaseId must be a kebab-case identifier.",
            "buildCommit must be a git commit hash.",
            "testEvidence must be a non-empty array of passed test evidence.",
            "widgets must be a non-empty array of widget release entries.",
        ],
    );
    assert.deepEqual(
        validatePointerFixture(
            {
                schemaVersion: 2,
                environment: "",
                pointers: "bad",
            },
            { fileName: "other.json" },
        ),
        [
            "schemaVersion must be 1.",
            "environment must be a non-empty string.",
            "fileName must be pointers.json.",
            "pointers must be an array.",
        ],
    );
    assert.equal(typeof findReleaseDescriptor, "function");
    assert.equal(typeof validateReleaseCompatibility, "function");
});
