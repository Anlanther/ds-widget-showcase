import assert from "node:assert/strict";
import test from "node:test";
import {
    normalizeAppInput,
    normalizeWorkspaceInput,
} from "./catalog-input-normalizers.mjs";

function appInput(overrides = {}) {
    return {
        name: "Risk Review",
        description: "Review risk",
        category: "Risk",
        tags: ["Risk"],
        icon: "grid",
        iconTone: "primary",
        ...overrides,
    };
}

function workspaceInput(overrides = {}) {
    return {
        label: "Risk Review",
        icon: "grid",
        description: "Review risk",
        ...overrides,
    };
}

function assertHttpError(callback, message) {
    assert.throws(callback, (error) => {
        assert.equal(error.status, 400);
        assert.equal(error.message, message);
        return true;
    });
}

test("normalizes app payloads and deduplicates tags case-insensitively", () => {
    assert.deepEqual(
        normalizeAppInput(
            appInput({
                name: " Risk Review ",
                description: " Review risk ",
                category: " data governance ",
                tags: [" Risk ", "risk", " Review "],
                icon: " grid ",
            }),
        ),
        {
            name: "Risk Review",
            description: "Review risk",
            category: "Data Governance",
            tags: ["Risk", "Review"],
            icon: "grid",
            iconTone: "primary",
        },
    );
});

test("rejects invalid app payloads with stable messages", () => {
    const cases = [
        [null, "App payload must be an object."],
        [appInput({ name: " " }), "App metadata is invalid."],
        [appInput({ iconTone: "accent" }), "App metadata is invalid."],
        [appInput({ category: undefined }), "App category is required."],
        [appInput({ category: "Unknown" }), "App category is invalid."],
        [appInput({ tags: "risk" }), "App tags must be an array of strings."],
        [
            appInput({ tags: ["Risk", " "] }),
            "App tags must be an array of strings.",
        ],
    ];
    for (const [value, message] of cases) {
        assertHttpError(() => normalizeAppInput(value), message);
    }
});

test("normalizes workspace payloads with layout and badge defaults", () => {
    assert.deepEqual(
        normalizeWorkspaceInput(
            workspaceInput({
                label: " Risk Review ",
                icon: " grid ",
                description: " Review risk ",
                badge: " Beta ",
                badgeVariant: "warning",
            }),
        ),
        {
            label: "Risk Review",
            icon: "grid",
            description: "Review risk",
            layoutMode: "fit",
            badge: "Beta",
            badgeVariant: "warning",
        },
    );
    assert.deepEqual(
        normalizeWorkspaceInput(
            workspaceInput({
                layoutMode: "scroll",
                badge: "Alpha",
            }),
        ),
        {
            label: "Risk Review",
            icon: "grid",
            description: "Review risk",
            layoutMode: "scroll",
            badge: "Alpha",
            badgeVariant: "neutral",
        },
    );
    assert.deepEqual(
        normalizeWorkspaceInput(
            workspaceInput({
                badge: "   ",
                badgeVariant: "info",
            }),
        ),
        {
            label: "Risk Review",
            icon: "grid",
            description: "Review risk",
            layoutMode: "fit",
        },
    );
});

test("rejects invalid workspace payloads with stable messages", () => {
    const cases = [
        [null, "Workspace payload must be an object."],
        [workspaceInput({ label: " " }), "Workspace metadata is invalid."],
        [workspaceInput({ description: 1 }), "Workspace metadata is invalid."],
        [workspaceInput({ badge: 1 }), "Workspace metadata is invalid."],
        [
            workspaceInput({ badgeVariant: "accent" }),
            "Workspace metadata is invalid.",
        ],
        [
            workspaceInput({ layoutMode: "grid" }),
            "Workspace metadata is invalid.",
        ],
    ];
    for (const [value, message] of cases) {
        assertHttpError(() => normalizeWorkspaceInput(value), message);
    }
});
