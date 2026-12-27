import assert from "node:assert/strict";
import test from "node:test";
import { validatePointerFixture } from "../release-validation.mjs";
import {
    NOW,
    descriptorByRelease,
    fixtureContext,
    validationContext,
} from "../state/release-test-helpers.mjs";

test("pointer fixtures reject missing releases and duplicate active widgets", () => {
    const { configuration } = fixtureContext();
    const pointerFixture = {
        schemaVersion: 1,
        environment: "preview",
        pointers: [
            {
                projectId: "issuer-research",
                releaseId: "missing-release",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-investment-research",
            },
            {
                projectId: "issuer-research",
                releaseId: "issuer-research-1.0.0",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-investment-research",
            },
        ],
    };
    const errors = validatePointerFixture(pointerFixture, {
        fileName: "pointers.json",
        environment: "preview",
        registry: configuration.registry,
        releases: configuration.releases,
        inventory: configuration.inventory,
        hostProfile: configuration.hostProfile,
        workspaceRoot: configuration.workspaceRoot,
    });
    assert.ok(errors.some((error) => error.includes("does not exist")));
    assert.ok(errors.some((error) => error.includes("duplicate pointer")));

    const duplicateWidgets = {
        schemaVersion: 1,
        environment: "preview",
        pointers: [
            {
                projectId: "issuer-research",
                releaseId: "issuer-research-1.0.0",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-investment-research",
            },
            {
                projectId: "portfolio-exposure",
                releaseId: "portfolio-exposure-1.0.0",
                revision: 1,
                previousReleaseId: null,
                updatedAt: NOW,
                updatedBy: "team-portfolio-management",
            },
        ],
    };
    const releases = structuredClone(configuration.releases);
    const portfolioDescriptor = descriptorByRelease(
        releases,
        "portfolio-exposure",
        "portfolio-exposure-1.0.0",
    );
    portfolioDescriptor.widgets[0].widgetType = "credit-ratings";
    portfolioDescriptor.widgets[0].container = "widgets_credit_ratings";
    const duplicateErrors = validatePointerFixture(duplicateWidgets, {
        fileName: "pointers.json",
        environment: "preview",
        registry: configuration.registry,
        releases,
        inventory: configuration.inventory,
        hostProfile: configuration.hostProfile,
        workspaceRoot: configuration.workspaceRoot,
    });
    assert.ok(
        duplicateErrors.some((error) =>
            error.includes('widget type "credit-ratings" is also provided'),
        ),
    );
});

test("validates pointer fixture records and reports unregistered projects and missing releases", () => {
    const { configuration, options } = validationContext();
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
    const { configuration, options } = validationContext();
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
