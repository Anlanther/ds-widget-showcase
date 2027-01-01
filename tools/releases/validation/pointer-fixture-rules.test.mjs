import assert from "node:assert/strict";
import test from "node:test";
import { validatePointerFixture } from "../release-validation.mjs";
import {
    NOW,
    descriptorByRelease,
    fixtureContext,
    validationContext,
} from "../state/release-test-helpers.mjs";

function pointer(projectId, releaseId, overrides = {}) {
    return {
        projectId,
        releaseId,
        revision: 1,
        previousReleaseId: null,
        updatedAt: NOW,
        updatedBy: "actor",
        ...overrides,
    };
}

function fixture(pointers, environment = "preview") {
    return { schemaVersion: 1, environment, pointers };
}

test("pointer fixtures reject missing releases, duplicates and invalid records", () => {
    const { configuration } = fixtureContext();
    const options = {
        fileName: "pointers.json",
        environment: "preview",
        registry: configuration.registry,
        releases: configuration.releases,
        inventory: configuration.inventory,
        hostProfile: configuration.hostProfile,
        workspaceRoot: configuration.workspaceRoot,
    };
    const errors = validatePointerFixture(
        fixture([
            pointer("issuer-research", "missing-release"),
            pointer("issuer-research", "issuer-research-1.0.0"),
        ]),
        options,
    );
    assert.ok(errors.some((error) => error.includes("does not exist")));
    assert.ok(errors.some((error) => error.includes("duplicate pointer")));
    const releases = structuredClone(configuration.releases);
    const portfolioDescriptor = descriptorByRelease(
        releases,
        "portfolio-exposure",
        "portfolio-exposure-1.0.0",
    );
    portfolioDescriptor.widgets[0].widgetType = "credit-ratings";
    portfolioDescriptor.widgets[0].container = "widgets_credit_ratings";
    const duplicateErrors = validatePointerFixture(
        fixture([
            pointer("issuer-research", "issuer-research-1.0.0"),
            pointer("portfolio-exposure", "portfolio-exposure-1.0.0"),
        ]),
        { ...options, releases },
    );
    assert.ok(
        duplicateErrors.some((error) =>
            error.includes('widget type "credit-ratings" is also provided'),
        ),
    );

    const { options: contextOptions } = validationContext();
    const context = {
        fileName: "pointers.json",
        registry: contextOptions.registry,
        releases: configuration.releases,
        inventory: contextOptions.inventory,
        hostProfile: contextOptions.hostProfile,
        workspaceRoot: contextOptions.workspaceRoot,
    };
    const invalidErrors = validatePointerFixture(
        fixture([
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
        ]),
        context,
    );
    for (const expected of [
        "pointers[0] must be an object.",
        "pointers[1].projectId must be a kebab-case string.",
        'pointers[1]: release "" for project "Bad_Project" does not exist in configuration/releases.',
        "pointers[1].revision must be a positive integer.",
        "pointers[1].reason must be a string when present.",
    ]) {
        assert.ok(invalidErrors.includes(expected), expected);
    }
    assert.deepEqual(
        validatePointerFixture(fixture([], "preview"), {
            fileName: "pointers.json",
            environment: "development",
        }),
        ['environment must match "development".'],
    );
    assert.deepEqual(
        validatePointerFixture(
            fixture(
                [pointer("issuer-research", "issuer-research-1.0.0")],
                "production",
            ),
            { ...context, environment: "production" },
        ),
        [
            'pointers[0]: project "issuer-research" does not support environment "production".',
        ],
    );
});
