import assert from "node:assert/strict";
import test from "node:test";
import {
    findReleaseDescriptor,
    validateReleaseCompatibility,
    validateReleaseDescriptor,
    validateTestEvidence,
} from "../release-validation.mjs";
import {
    descriptorByRelease,
    fixtureContext,
    validationContext,
} from "../state/release-test-helpers.mjs";

test("release descriptors reject duplicates, unapproved origins and incompatible runtime requirements", () => {
    const { configuration } = fixtureContext();
    const base = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.0.0",
        ),
    );
    const validate = (descriptor) =>
        validateReleaseDescriptor(descriptor, {
            fileName: `${descriptor.releaseId}.json`,
            registry: configuration.registry,
            inventory: configuration.inventory,
            hostProfile: configuration.hostProfile,
            workspaceRoot: configuration.workspaceRoot,
        });

    const duplicateWidget = structuredClone(base);
    duplicateWidget.widgets.push(structuredClone(duplicateWidget.widgets[0]));
    assert.ok(
        validate(duplicateWidget).some((error) =>
            error.includes("duplicate widgetType"),
        ),
    );

    const duplicateContainer = structuredClone(base);
    duplicateContainer.widgets[1].container =
        duplicateContainer.widgets[0].container;
    assert.ok(
        validate(duplicateContainer).some(
            (error) =>
                error.includes("container must match") ||
                error.includes("duplicate container"),
        ),
    );

    const unapprovedOrigin = structuredClone(base);
    unapprovedOrigin.widgets[0].remoteEntry =
        "https://unapproved.example.com/releases/widgets/issuer-research/security-search/1.0.0/remoteEntry.js";
    assert.ok(
        validate(unapprovedOrigin).some((error) =>
            error.includes("not in the approved remote origins"),
        ),
    );

    const wrongPath = structuredClone(base);
    wrongPath.widgets[0].remoteEntry =
        "http://localhost:4300/widgets/issuer-research/security-search/1.0.0/remoteEntry.js";
    assert.ok(
        validate(wrongPath).some((error) =>
            error.includes("immutable release asset"),
        ),
    );

    const mismatchedOwner = structuredClone(base);
    mismatchedOwner.widgets[0].projectId = "portfolio-exposure";
    assert.ok(
        validate(mismatchedOwner).some((error) =>
            error.includes("projectId must match the release descriptor"),
        ),
    );

    const incompatibleContract = structuredClone(base);
    incompatibleContract.widgets[0].hostContractRange = "^2.0.0";
    assert.ok(
        validate(incompatibleContract).some((error) =>
            error.includes("does not support host contract"),
        ),
    );

    const incompatibleSingleton = structuredClone(base);
    incompatibleSingleton.widgets[0].requiredSingletons["@angular/core"] =
        "^21.0.0";
    assert.ok(
        validate(incompatibleSingleton).some((error) =>
            error.includes('the host provides "22.3.4"'),
        ),
    );

    const missingSmokeEvidence = structuredClone(base);
    missingSmokeEvidence.testEvidence = [];
    assert.ok(
        validate(missingSmokeEvidence).some((error) =>
            error.includes("testEvidence"),
        ),
    );

    const failedEvidence = structuredClone(base);
    failedEvidence.testEvidence[0].status = "failed";
    assert.ok(
        validate(failedEvidence).some((error) =>
            error.includes("passed evidence"),
        ),
    );
});

test("validates descriptor file names and project registration", () => {
    const { descriptor, options } = validationContext();
    const wrongFileName = validateReleaseDescriptor(descriptor, {
        fileName: "other.json",
        ...options,
    });
    assert.ok(
        wrongFileName.includes("fileName must be issuer-research-1.0.0.json."),
    );
    const unregistered = structuredClone(descriptor);
    unregistered.projectId = "missing-project";
    assert.ok(
        validateReleaseDescriptor(unregistered, {
            fileName: "issuer-research-1.0.0.json",
            ...options,
        }).includes(
            'projectId "missing-project" is not registered in configuration/projects.',
        ),
    );
});

test("validates test evidence entries and required integration suites", () => {
    const errors = validateTestEvidence(
        [
            null,
            { suite: "", command: "", status: "skipped" },
            { suite: "missing.spec.ts", command: "npm test", status: "passed" },
        ],
        {
            workspaceRoot: "/nonexistent-root-for-release-validation",
            registryRecord: {
                e2eSuites: [
                    {
                        suiteId: "integration",
                        integration: true,
                        specs: ["registered.spec.ts"],
                    },
                ],
            },
        },
    );
    assert.deepEqual(errors, [
        "testEvidence[0] must be an object.",
        "testEvidence[1].suite must be a repository path.",
        "testEvidence[1].command must be a non-empty command.",
        'testEvidence[1].status must be "passed" or "failed".',
        'testEvidence[2].suite "missing.spec.ts" does not exist.',
        'testEvidence must include the registered integration suite "registered.spec.ts".',
    ]);
});

test("finds descriptors and validates compatibility using the release file name", () => {
    const { configuration, descriptor, options } = validationContext();
    assert.equal(
        findReleaseDescriptor(
            undefined,
            "issuer-research",
            "issuer-research-1.0.0",
        ),
        undefined,
    );
    assert.equal(
        findReleaseDescriptor(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.3.0",
        )?.releaseId,
        "issuer-research-1.3.0",
    );
    assert.deepEqual(validateReleaseCompatibility(descriptor, options), []);
    const invalid = structuredClone(descriptor);
    invalid.schemaVersion = 2;
    assert.ok(
        validateReleaseCompatibility(invalid, options).includes(
            "schemaVersion must be 1.",
        ),
    );
    const missingReleaseId = structuredClone(descriptor);
    delete missingReleaseId.releaseId;
    assert.ok(
        validateReleaseCompatibility(missingReleaseId, options).includes(
            "releaseId must be a kebab-case identifier.",
        ),
    );
});
