import assert from "node:assert/strict";
import test from "node:test";
import {
    findReleaseDescriptor,
    validateReleaseDescriptor,
    validateTestEvidence,
} from "../release-validation.mjs";
import {
    descriptorByRelease,
    fixtureContext,
    validationContext,
} from "../state/release-test-helpers.mjs";

test("release descriptors reject duplicates, bad origins, compatibility and evidence", () => {
    const { configuration } = fixtureContext();
    const base = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "showcase-examples",
            "showcase-examples-1.0.0",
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
    const cases = [
        [
            (d) => d.widgets.push(structuredClone(d.widgets[0])),
            "duplicate widgetType",
        ],
        [
            (d) => {
                d.widgets[1].container = d.widgets[0].container;
            },
            "duplicate container",
        ],
        [
            (d) => {
                d.widgets[0].remoteEntry =
                    "https://unapproved.example.com/releases/widgets/showcase-examples/core-grid/1.0.0/remoteEntry.js";
            },
            "not in the approved remote origins",
        ],
        [
            (d) => {
                d.widgets[0].projectId = "employee-directory";
            },
            "projectId must match the release descriptor",
        ],
        [
            (d) => {
                d.widgets[0].hostContractRange = "^3.0.0";
            },
            "does not support host contract",
        ],
        [
            (d) => {
                d.widgets[0].requiredSingletons["@angular/core"] = "^21.0.0";
            },
            'the host provides "22.3.4"',
        ],
        [
            (d) => {
                d.testEvidence = [];
            },
            "testEvidence",
        ],
        [
            (d) => {
                d.testEvidence[0].status = "failed";
            },
            "passed evidence",
        ],
    ];
    for (const [mutate, expected] of cases) {
        const descriptor = structuredClone(base);
        mutate(descriptor);
        assert.ok(
            validate(descriptor).some((error) => error.includes(expected)),
            expected,
        );
    }
});

test("validates descriptor file names, registration, evidence and lookups", () => {
    const { configuration, descriptor, options } = validationContext();
    const context = { fileName: `${descriptor.releaseId}.json`, ...options };
    assert.ok(
        validateReleaseDescriptor(descriptor, {
            fileName: "other.json",
            ...options,
        }).includes("fileName must be showcase-examples-1.0.0.json."),
    );
    assert.ok(
        validateReleaseDescriptor(
            { ...structuredClone(descriptor), projectId: "missing-project" },
            context,
        ).includes(
            'projectId "missing-project" is not registered in configuration/projects.',
        ),
    );
    const evidenceErrors = validateTestEvidence(
        [
            null,
            { suite: "missing.spec.ts", command: "npm test", status: "passed" },
        ],
        {
            workspaceRoot: "/nonexistent-root",
            registryRecord: {
                e2eSuites: [
                    { integration: true, specs: ["registered.spec.ts"] },
                ],
            },
        },
    );
    for (const expected of [
        "testEvidence[0] must be an object.",
        'testEvidence[1].suite "missing.spec.ts" does not exist.',
        'testEvidence must include the registered integration suite "registered.spec.ts".',
    ]) {
        assert.ok(evidenceErrors.includes(expected), expected);
    }
    assert.equal(
        findReleaseDescriptor(
            undefined,
            "showcase-examples",
            "showcase-examples-1.0.0",
        ),
        undefined,
    );
    assert.equal(
        findReleaseDescriptor(
            configuration.releases,
            "showcase-examples",
            "showcase-examples-1.1.0",
        )?.releaseId,
        "showcase-examples-1.1.0",
    );
    assert.deepEqual(validateReleaseDescriptor(descriptor, context), []);
});
