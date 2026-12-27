import assert from "node:assert/strict";
import test from "node:test";
import { validateWidgetReleaseEntry } from "../release-validation.mjs";
import { validationContext } from "../state/release-test-helpers.mjs";

test("validates widget release entry fields", () => {
    const { options } = validationContext();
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
        "Bad_Widget@bad: frame must be an object with boolean hideHeader and transparentBackground fields.",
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
    assert.ok(
        minimal.includes(
            "widget entry: frame must be an object with boolean hideHeader and transparentBackground fields.",
        ),
    );
});

test("validates widget release frame config fields", () => {
    const badFrame = validateWidgetReleaseEntry(
        {
            widgetType: "alpha",
            version: "1.0.0",
            frame: {
                hideHeader: "yes",
                transparentBackground: 1,
                extra: true,
            },
        },
        {},
    );
    for (const expected of [
        "alpha@1.0.0: frame.extra is not a supported frame field.",
        "alpha@1.0.0: frame.hideHeader must be a boolean.",
        "alpha@1.0.0: frame.transparentBackground must be a boolean.",
    ]) {
        assert.ok(badFrame.includes(expected), expected);
    }
});

test("validates remote entry URLs, origins, paths and required singleton ranges", () => {
    const { descriptor, options } = validationContext();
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
    const { descriptor, options } = validationContext();
    const entry = structuredClone(descriptor.widgets[0]);
    entry.name = "Wrong Name";
    entry.description = "Wrong description";
    entry.category = "Other";
    entry.icon = "other";
    entry.iconTone = "warning";
    entry.defaultCols = 9;
    entry.defaultRows = 9;
    entry.stateSchemaVersion = 2;
    entry.frame = { hideHeader: true, transparentBackground: true };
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
        "credit-ratings@1.0.0: widget entry frame must match widget metadata.",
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
