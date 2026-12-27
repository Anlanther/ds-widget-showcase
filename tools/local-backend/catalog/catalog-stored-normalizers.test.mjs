import assert from "node:assert/strict";
import test from "node:test";
import {
    normalizeStoredApp,
    normalizeStoredWorkspace,
} from "./catalog-stored-normalizers.mjs";

const TIMESTAMP = "2026-01-01T00:00:00.000Z";

function storedWorkspace(overrides = {}) {
    return {
        key: "workspace",
        label: "Risk Review",
        icon: "grid",
        description: "Review risk",
        layoutMode: "fit",
        widgetTypes: [],
        createdAt: TIMESTAMP,
        updatedAt: TIMESTAMP,
        ...overrides,
    };
}

function storedApp(overrides = {}) {
    return {
        id: "managed:test",
        slug: "test",
        name: "Test",
        description: "Test app",
        category: "Risk",
        tags: ["test"],
        icon: "grid",
        iconTone: "primary",
        origin: "managed",
        workspaces: [storedWorkspace()],
        createdAt: TIMESTAMP,
        updatedAt: TIMESTAMP,
        ...overrides,
    };
}

test("normalizes stored workspaces with trimmed fields and widget types", () => {
    assert.deepEqual(
        normalizeStoredWorkspace(
            storedWorkspace({
                key: " workspace ",
                label: " Risk Review ",
                icon: " grid ",
                description: " Review risk ",
                layoutMode: "scroll",
                widgetTypes: [" core-grid ", "core-grid", "core-chart"],
                badge: " Beta ",
                badgeVariant: "info",
            }),
        ),
        {
            key: "workspace",
            label: "Risk Review",
            icon: "grid",
            description: "Review risk",
            layoutMode: "scroll",
            widgetTypes: ["core-grid", "core-chart"],
            createdAt: TIMESTAMP,
            updatedAt: TIMESTAMP,
            badge: "Beta",
            badgeVariant: "info",
        },
    );
    assert.deepEqual(
        normalizeStoredWorkspace(storedWorkspace({ widgetTypes: undefined })),
        storedWorkspace({ widgetTypes: [] }),
    );
    assert.deepEqual(
        normalizeStoredWorkspace(
            storedWorkspace({ badge: "Alpha", badgeVariant: undefined }),
        ),
        { ...storedWorkspace(), badge: "Alpha", badgeVariant: "neutral" },
    );
    assert.deepEqual(
        normalizeStoredWorkspace(
            storedWorkspace({ badge: "   ", badgeVariant: "info" }),
        ),
        storedWorkspace(),
    );
});

test("rejects invalid stored workspaces", () => {
    for (const value of [
        null,
        storedWorkspace({ key: " " }),
        storedWorkspace({ description: 1 }),
        storedWorkspace({ badge: 1 }),
        storedWorkspace({ badgeVariant: "accent" }),
        storedWorkspace({ layoutMode: "grid" }),
        storedWorkspace({ createdAt: " " }),
        storedWorkspace({ widgetTypes: "core-grid" }),
        storedWorkspace({ widgetTypes: ["core-grid", " "] }),
    ]) {
        assert.equal(normalizeStoredWorkspace(value), undefined);
    }
});

test("normalizes stored apps and canonicalizes legacy categories", () => {
    const normalized = normalizeStoredApp(
        storedApp({
            id: " managed:test ",
            slug: " test ",
            name: " Test ",
            description: " Test app ",
            category: "Personal",
            tags: [" test ", "risk"],
            icon: " grid ",
            workspaces: [
                storedWorkspace({
                    key: " workspace ",
                    label: " Test ",
                    widgetTypes: [" core-grid ", "core-grid"],
                }),
            ],
        }),
    );
    assert.deepEqual(normalized, {
        id: "managed:test",
        slug: "test",
        name: "Test",
        description: "Test app",
        category: "General",
        tags: ["test", "risk"],
        icon: "grid",
        iconTone: "primary",
        origin: "managed",
        workspaces: [
            storedWorkspace({
                label: "Test",
                widgetTypes: ["core-grid"],
            }),
        ],
        createdAt: TIMESTAMP,
        updatedAt: TIMESTAMP,
    });
    assert.equal(
        normalizeStoredApp(storedApp({ category: " data governance " }))
            ?.category,
        "Data Governance",
    );
    assert.equal(
        normalizeStoredApp(storedApp({ category: undefined }))?.category,
        "General",
    );
});

test("rejects invalid stored apps", () => {
    for (const value of [
        null,
        storedApp({ id: " " }),
        storedApp({ slug: " " }),
        storedApp({ name: " " }),
        storedApp({ description: 1 }),
        storedApp({ tags: "test" }),
        storedApp({ tags: [" "] }),
        storedApp({ icon: " " }),
        storedApp({ iconTone: "accent" }),
        storedApp({ origin: "external" }),
        storedApp({ workspaces: "workspace" }),
        storedApp({ workspaces: [storedWorkspace({ layoutMode: "grid" })] }),
        storedApp({ createdAt: " " }),
    ]) {
        assert.equal(normalizeStoredApp(value), undefined);
    }
});
