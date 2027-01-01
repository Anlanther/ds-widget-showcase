import assert from "node:assert/strict";
import test from "node:test";
import { validateWidgetReleaseEntry } from "../release-validation.mjs";
import {
    validateCapabilities,
    validateHostCompatibility,
    validateInventoryAlignment,
} from "./widget-contract-rules.mjs";
import { validationContext } from "../state/release-test-helpers.mjs";

const HOST_PROFILE = {
    hostContractVersion: "1.0.0",
    singletons: { "@angular/core": "22.0.0", "@angular/router": "22.0.0" },
};

function metadata(overrides = {}) {
    return {
        type: "credit-ratings",
        name: "Credit Ratings",
        description: "Description",
        category: "Research",
        icon: "target",
        iconTone: "primary",
        defaultCols: 4,
        defaultRows: 3,
        hostContractRange: "^1.0.0",
        stateSchemaVersion: 1,
        tags: ["risk"],
        publishes: ["risk.updated.v1"],
        subscribes: [],
        requiredSingletons: { "@angular/core": "^22.0.0" },
        frame: { hideHeader: false, transparentBackground: true },
        ...overrides,
    };
}

test("validates capabilities, host compatibility and inventory alignment", () => {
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
            {
                hostContractRange: "^2.0.0",
                requiredSingletons: {
                    "@angular/core": "bad-range",
                    "unknown-package": "^1.0.0",
                },
            },
            HOST_PROFILE,
        ),
        [
            'hostContractRange "^2.0.0" does not support host contract "1.0.0".',
            "requiredSingletons.@angular/core must declare a valid semver range.",
            "requiredSingletons.unknown-package is not provided by the host runtime profile.",
        ],
    );
    const inventory = {
        widgets: [
            {
                projectId: "issuer-research",
                container: "widgets_credit_ratings",
                metadata: metadata(),
            },
        ],
        messageWireValues: ["risk.updated.v1"],
    };
    assert.deepEqual(
        validateInventoryAlignment(
            {
                projectId: "issuer-research",
                container: "widgets_credit_ratings",
                ...metadata(),
            },
            {
                projectId: "issuer-research",
                widgetType: "credit-ratings",
                container: "widgets_credit_ratings",
                registry: new Map([["issuer-research", {}]]),
                inventory,
            },
        ),
        [],
    );
    const mismatched = validateInventoryAlignment(
        {
            projectId: "other-project",
            container: "other_container",
            ...metadata({ name: "Wrong", publishes: ["unknown.v1"] }),
        },
        {
            projectId: "other-project",
            widgetType: "credit-ratings",
            container: "other_container",
            registry: new Map(),
            inventory,
        },
    );
    for (const expected of [
        'projectId "other-project" is not registered in configuration/projects.',
        'container must match the inventory container "widgets_credit_ratings".',
        'widget entry name must match widget metadata ("Credit Ratings").',
        'message "unknown.v1" is not in the interop message catalog.',
    ]) {
        assert.ok(mismatched.includes(expected), expected);
    }
});

test("validates widget entry fields, remote entries and metadata", () => {
    const { descriptor, options } = validationContext();
    const invalidEntry = {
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
    };
    const errors = validateWidgetReleaseEntry(invalidEntry, options);
    for (const expected of [
        "Bad_Widget@bad: widgetType must be a kebab-case string.",
        "Bad_Widget@bad: container must be a federation container name.",
        "Bad_Widget@bad: remoteEntry must be an absolute HTTP URL.",
        "Bad_Widget@bad: iconTone is invalid.",
        "Bad_Widget@bad: publishes must be an array of message wire values.",
        "Bad_Widget@bad: requiredSingletons must map shared runtime packages to semver ranges.",
        "Bad_Widget@bad: frame must be an object with boolean hideHeader and transparentBackground fields.",
        'Bad_Widget@bad: widgetType "Bad_Widget" is not in the workspace widget inventory.',
    ]) {
        assert.ok(errors.includes(expected), expected);
    }
    const badFrame = validateWidgetReleaseEntry(
        {
            widgetType: "alpha",
            version: "1.0.0",
            frame: { hideHeader: "yes", transparentBackground: 1, extra: true },
        },
        {},
    );
    assert.ok(
        badFrame.includes(
            "alpha@1.0.0: frame.extra is not a supported frame field.",
        ),
    );
    const entry = structuredClone(descriptor.widgets[0]);
    assert.deepEqual(
        validateWidgetReleaseEntry(structuredClone(entry), options),
        [],
    );
    for (const [remoteEntry, expected] of [
        [
            `${entry.remoteEntry}?x=1`,
            "remoteEntry must not contain query parameters or fragments.",
        ],
        ["http://[", "remoteEntry must be an absolute URL."],
        [
            "https://unapproved.example.com/releases/widgets/issuer-research/credit-ratings/1.0.0/remoteEntry.js",
            'remoteEntry origin "https://unapproved.example.com" is not in the approved remote origins.',
        ],
    ]) {
        assert.ok(
            validateWidgetReleaseEntry(
                { ...entry, remoteEntry },
                options,
            ).includes(`credit-ratings@1.0.0: ${expected}`),
            expected,
        );
    }
    const metadataErrors = validateWidgetReleaseEntry(
        {
            ...structuredClone(entry),
            name: "Wrong Name",
            publishes: ["unknown.message.v1"],
        },
        options,
    );
    assert.ok(
        metadataErrors.includes(
            'credit-ratings@1.0.0: widget entry name must match widget metadata ("Credit Ratings").',
        ),
    );
    assert.ok(
        metadataErrors.includes(
            'credit-ratings@1.0.0: message "unknown.message.v1" is not in the interop message catalog.',
        ),
    );
});
