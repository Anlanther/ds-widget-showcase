import assert from "node:assert/strict";
import test from "node:test";
import { loadReleaseConfigurationOrThrow } from "./release-fixtures.mjs";
import {
    findReleaseDescriptor,
    validatePointerFixture,
    validateReleaseCompatibility,
    validateReleaseDescriptor,
    validateTestEvidence,
    validateWidgetReleaseEntry,
} from "./release-validation.mjs";

const NOW = "2026-12-25T12:00:00.000Z";

function createContext() {
    const configuration = loadReleaseConfigurationOrThrow();
    const descriptor = structuredClone(
        configuration.releases.find(
            (candidate) =>
                candidate.projectId === "issuer-research" &&
                candidate.releaseId === "issuer-research-1.0.0",
        ),
    );
    return {
        configuration,
        descriptor,
        options: {
            registry: configuration.registry,
            inventory: configuration.inventory,
            hostProfile: configuration.hostProfile,
            workspaceRoot: configuration.workspaceRoot,
        },
    };
}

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
    const { options } = createContext();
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
});

test("validates descriptor file names, project registration and widget entries", () => {
    const { descriptor, options } = createContext();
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

    const entryErrors = validateWidgetReleaseEntry(
        {
            widgetType: "Bad_Widget",
            container: "Bad-Container",
            projectId: "Bad_Project",
            version: "bad",
            remoteEntry: "not-a-url",
            digest: "bad",
            name: "",
            description: 5,
            category: "",
            tags: "bad",
            icon: "",
            iconTone: "purple",
            defaultCols: 0,
            defaultRows: 0,
            publishes: "bad",
            subscribes: "bad",
            hostContractRange: "bad",
            requiredSingletons: {},
            stateSchemaVersion: 0,
        },
        options,
    );
    assert.deepEqual(entryErrors, [
        "Bad_Widget@bad: widgetType must be a kebab-case string.",
        "Bad_Widget@bad: container must be a federation container name.",
        "Bad_Widget@bad: projectId must be a kebab-case string.",
        "Bad_Widget@bad: version must be a semver version.",
        "Bad_Widget@bad: remoteEntry must be an absolute HTTP URL.",
        "Bad_Widget@bad: digest must use the sha256:<hex> format.",
        "Bad_Widget@bad: name must be a non-empty string.",
        "Bad_Widget@bad: description must be a string.",
        "Bad_Widget@bad: category must be a non-empty string.",
        "Bad_Widget@bad: tags must be an array of non-empty strings.",
        "Bad_Widget@bad: icon must be a non-empty string.",
        "Bad_Widget@bad: iconTone is invalid.",
        "Bad_Widget@bad: defaultCols must be a positive integer.",
        "Bad_Widget@bad: defaultRows must be a positive integer.",
        "Bad_Widget@bad: publishes must be an array of message wire values.",
        "Bad_Widget@bad: subscribes must be an array of message wire values.",
        "Bad_Widget@bad: hostContractRange must declare a valid semver range.",
        "Bad_Widget@bad: requiredSingletons must map shared runtime packages to semver ranges.",
        "Bad_Widget@bad: stateSchemaVersion must be a positive integer.",
        'Bad_Widget@bad: projectId "Bad_Project" is not registered in configuration/projects.',
        'Bad_Widget@bad: widgetType "Bad_Widget" is not in the workspace widget inventory.',
    ]);

    const minimal = validateWidgetReleaseEntry({}, {});
    assert.ok(
        minimal.includes(
            "widget entry: widgetType must be a kebab-case string.",
        ),
    );
    assert.ok(
        minimal.includes(
            "widget entry: requiredSingletons must map shared runtime packages to semver ranges.",
        ),
    );
});

test("validates remote entry URLs, origins, paths and required singleton ranges", () => {
    const { descriptor, options } = createContext();
    const entry = structuredClone(descriptor.widgets[0]);
    assert.deepEqual(
        validateWidgetReleaseEntry(structuredClone(entry), options),
        [],
    );

    const withQuery = {
        ...entry,
        remoteEntry: `${entry.remoteEntry}?x=1`,
    };
    assert.ok(
        validateWidgetReleaseEntry(withQuery, options).includes(
            "credit-ratings@1.0.0: remoteEntry must not contain query parameters or fragments.",
        ),
    );
    const malformed = { ...entry, remoteEntry: "http://[" };
    assert.ok(
        validateWidgetReleaseEntry(malformed, options).includes(
            "credit-ratings@1.0.0: remoteEntry must be an absolute URL.",
        ),
    );
    const unapproved = {
        ...entry,
        remoteEntry:
            "https://unapproved.example.com/releases/widgets/issuer-research/credit-ratings/1.0.0/remoteEntry.js",
    };
    assert.ok(
        validateWidgetReleaseEntry(unapproved, options).includes(
            'credit-ratings@1.0.0: remoteEntry origin "https://unapproved.example.com" is not in the approved remote origins.',
        ),
    );
    const wrongPath = {
        ...entry,
        remoteEntry:
            "http://localhost:4300/releases/widgets/issuer-research/credit-ratings/1.0.0/other.js",
    };
    assert.ok(
        validateWidgetReleaseEntry(wrongPath, options).includes(
            'credit-ratings@1.0.0: remoteEntry path must be "/releases/widgets/issuer-research/credit-ratings/1.0.0/remoteEntry.js" for an immutable release asset.',
        ),
    );

    const badSingletons = structuredClone(entry);
    badSingletons.requiredSingletons = {
        "@angular/core": "not-a-range",
        "unknown-package": "^1.0.0",
    };
    const singletonErrors = validateWidgetReleaseEntry(badSingletons, options);
    assert.ok(
        singletonErrors.includes(
            "credit-ratings@1.0.0: requiredSingletons.@angular/core must declare a valid semver range.",
        ),
    );
    assert.ok(
        singletonErrors.includes(
            "credit-ratings@1.0.0: requiredSingletons.unknown-package is not provided by the host runtime profile.",
        ),
    );
    assert.ok(
        singletonErrors.includes(
            "credit-ratings@1.0.0: widget entry requiredSingletons must match widget metadata.",
        ),
    );
    const noHostProfile = structuredClone(entry);
    noHostProfile.requiredSingletons = {};
    assert.ok(
        validateWidgetReleaseEntry(noHostProfile, {
            registry: options.registry,
            inventory: options.inventory,
        }).includes(
            "credit-ratings@1.0.0: requiredSingletons must map shared runtime packages to semver ranges.",
        ),
    );
});

test("compares widget entries with inventory metadata and message catalog", () => {
    const { descriptor, options } = createContext();
    const entry = structuredClone(descriptor.widgets[0]);
    entry.name = "Wrong Name";
    entry.description = "Wrong description";
    entry.category = "Other";
    entry.icon = "other";
    entry.iconTone = "warning";
    entry.defaultCols = 9;
    entry.defaultRows = 9;
    entry.stateSchemaVersion = 2;
    entry.tags = ["wrong"];
    entry.publishes = ["unknown.message.v1"];
    entry.subscribes = [];
    const errors = validateWidgetReleaseEntry(entry, options);
    for (const expected of [
        'credit-ratings@1.0.0: widget entry name must match widget metadata ("Credit Ratings").',
        'credit-ratings@1.0.0: widget entry description must match widget metadata ("Resolves credit ratings for the selected research instrument.").',
        'credit-ratings@1.0.0: widget entry category must match widget metadata ("Research").',
        'credit-ratings@1.0.0: widget entry icon must match widget metadata ("target").',
        'credit-ratings@1.0.0: widget entry iconTone must match widget metadata ("primary").',
        "credit-ratings@1.0.0: widget entry stateSchemaVersion must match widget metadata (1).",
        "credit-ratings@1.0.0: widget entry tags must match widget metadata.",
        "credit-ratings@1.0.0: widget entry publishes must match widget metadata.",
        "credit-ratings@1.0.0: widget entry subscribes must match widget metadata.",
        'credit-ratings@1.0.0: message "unknown.message.v1" is not in the interop message catalog.',
    ]) {
        assert.ok(errors.includes(expected), expected);
    }

    const mismatched = structuredClone(descriptor.widgets[0]);
    mismatched.container = "widgets_security_search";
    mismatched.projectId = "portfolio-exposure";
    const mismatchedErrors = validateWidgetReleaseEntry(mismatched, {
        ...options,
        descriptorProjectId: "issuer-research",
    });
    assert.ok(
        mismatchedErrors.includes(
            'credit-ratings@1.0.0: projectId must match the release descriptor projectId "issuer-research".',
        ),
    );
    assert.ok(
        mismatchedErrors.includes(
            'credit-ratings@1.0.0: container must match the inventory container "widgets_credit_ratings".',
        ),
    );
    assert.ok(
        mismatchedErrors.includes(
            'credit-ratings@1.0.0: projectId must match the widget inventory owner "issuer-research".',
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

test("validates pointer fixture records and reports unregistered projects and missing releases", () => {
    const { configuration, options } = createContext();
    const errors = validatePointerFixture(
        {
            schemaVersion: 1,
            environment: "preview",
            pointers: [
                null,
                {
                    projectId: "Bad_Project",
                    releaseId: "",
                    revision: 0,
                    previousReleaseId: "missing",
                    updatedAt: "",
                    updatedBy: "",
                    reason: 5,
                },
                {
                    projectId: "missing-project",
                    releaseId: "missing-release",
                    revision: 1,
                    previousReleaseId: "missing-previous",
                    updatedAt: NOW,
                    updatedBy: "actor",
                    reason: "ok",
                },
            ],
        },
        {
            fileName: "pointers.json",
            registry: options.registry,
            releases: configuration.releases,
            inventory: options.inventory,
            hostProfile: options.hostProfile,
            workspaceRoot: options.workspaceRoot,
        },
    );
    assert.deepEqual(errors, [
        "pointers[0] must be an object.",
        "pointers[1].projectId must be a kebab-case string.",
        "pointers[1].releaseId must be a non-empty string.",
        'pointers[1]: release "" for project "Bad_Project" does not exist in configuration/releases.',
        "pointers[1].revision must be a positive integer.",
        'pointers[1].previousReleaseId must name an existing release for project "Bad_Project".',
        "pointers[1].updatedAt must be a non-empty timestamp.",
        "pointers[1].updatedBy must be a non-empty identifier.",
        "pointers[1].reason must be a string when present.",
        'pointers[2].projectId "missing-project" is not registered.',
        'pointers[2]: release "missing-release" for project "missing-project" does not exist in configuration/releases.',
        'pointers[2].previousReleaseId must name an existing release for project "missing-project".',
    ]);
});

test("validates pointer environments, existing releases and missing pointer coverage", () => {
    const { configuration, options } = createContext();
    assert.deepEqual(
        validatePointerFixture(
            {
                schemaVersion: 1,
                environment: "preview",
                pointers: [],
            },
            { fileName: "pointers.json", environment: "development" },
        ),
        ['environment must match "development".'],
    );
    assert.deepEqual(
        validatePointerFixture(
            {
                schemaVersion: 1,
                environment: "production",
                pointers: [
                    {
                        projectId: "issuer-research",
                        releaseId: "issuer-research-1.0.0",
                        revision: 1,
                        previousReleaseId: null,
                        updatedAt: NOW,
                        updatedBy: "actor",
                    },
                ],
            },
            {
                fileName: "pointers.json",
                environment: "production",
                registry: options.registry,
                releases: configuration.releases,
                inventory: options.inventory,
                hostProfile: options.hostProfile,
                workspaceRoot: options.workspaceRoot,
            },
        ),
        [
            'pointers[0]: project "issuer-research" does not support environment "production".',
        ],
    );
    const missing = validatePointerFixture(
        {
            schemaVersion: 1,
            environment: "preview",
            pointers: [],
        },
        {
            fileName: "pointers.json",
            environment: "preview",
            registry: options.registry,
            releases: configuration.releases,
            inventory: options.inventory,
            hostProfile: options.hostProfile,
            workspaceRoot: options.workspaceRoot,
        },
    );
    for (const projectId of [
        "issuer-research",
        "portfolio-exposure",
        "showcase-examples",
    ]) {
        assert.ok(
            missing.includes(
                `environment "preview" is missing a pointer fixture for project "${projectId}".`,
            ),
        );
    }
});

test("finds descriptors and validates compatibility using the release file name", () => {
    const { configuration, descriptor, options } = createContext();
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
