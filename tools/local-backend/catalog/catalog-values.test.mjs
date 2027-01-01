import assert from "node:assert/strict";
import test from "node:test";
import {
    appWorkspaceId,
    createDefaultWorkspace,
    isIconTone,
    toKebabCase,
    uniqueSlug,
    uniqueWorkspaceKey,
} from "./catalog-values.mjs";

test("recognizes supported icon tones", () => {
    for (const tone of [
        "neutral",
        "primary",
        "success",
        "warning",
        "danger",
        "info",
        "outline",
    ]) {
        assert.equal(isIconTone(tone), true);
    }
    for (const value of ["accent", "PRIMARY", "", null, undefined, 1]) {
        assert.equal(isIconTone(value), false);
    }
});

test("converts labels to kebab-case", () => {
    assert.equal(toKebabCase("Risk Review"), "risk-review");
    assert.equal(toKebabCase("  Café  Orders "), "cafe-orders");
    assert.equal(toKebabCase("DataGovernance"), "data-governance");
    assert.equal(toKebabCase("---"), "");
});

test("generates unique slugs and workspace keys with numeric suffixes", () => {
    assert.equal(uniqueSlug("Risk Review", new Set()), "risk-review");
    assert.equal(
        uniqueSlug("Risk Review", new Set(["risk-review"])),
        "risk-review-2",
    );
    assert.equal(
        uniqueSlug("Risk Review", new Set(["risk-review", "risk-review-2"])),
        "risk-review-3",
    );
    assert.equal(uniqueSlug("---", new Set()), "app");
    assert.equal(uniqueWorkspaceKey("Risk Review", new Set()), "risk-review");
    assert.equal(
        uniqueWorkspaceKey("Risk Review", new Set(["risk-review"])),
        "risk-review-2",
    );
    assert.equal(uniqueWorkspaceKey("---", new Set()), "workspace");
});

test("builds app workspace ids and default workspaces", () => {
    assert.equal(
        appWorkspaceId("core-dashboard", "typical-dashboard"),
        "app:core-dashboard:typical-dashboard",
    );
    assert.deepEqual(
        createDefaultWorkspace(
            "Risk Review",
            "grid",
            "Review risk",
            "2026-01-01T00:00:00.000Z",
        ),
        {
            key: "workspace",
            label: "Risk Review",
            icon: "grid",
            description: "Review risk",
            layoutMode: "fit",
            widgetTypes: [],
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
        },
    );
});
