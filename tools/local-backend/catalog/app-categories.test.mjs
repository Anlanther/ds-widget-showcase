import assert from "node:assert/strict";
import test from "node:test";
import { createAppCategoryRoutes } from "./app-category-routes.mjs";
import {
    getAppCategoryRegistry,
    normalizeAppInput,
    normalizeStoredApp,
} from "../catalog.mjs";
import { normalizeState } from "../state/state-normalization.mjs";

function appInput(overrides = {}) {
    return {
        name: "Risk Review",
        description: "Review risk",
        category: "Risk",
        tags: ["Risk", "risk", "review"],
        icon: "grid",
        iconTone: "primary",
        ...overrides,
    };
}

function storedApp(overrides = {}) {
    const timestamp = "2026-01-01T00:00:00.000Z";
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
        workspaces: [
            {
                key: "workspace",
                label: "Test",
                icon: "grid",
                description: "Test workspace",
                layoutMode: "fit",
                widgetTypes: [],
                createdAt: timestamp,
                updatedAt: timestamp,
            },
        ],
        createdAt: timestamp,
        updatedAt: timestamp,
        ...overrides,
    };
}

test("normalizes app input to canonical categories", () => {
    assert.equal(normalizeAppInput(appInput()).category, "Risk");
    assert.equal(
        normalizeAppInput(appInput({ category: " data governance " })).category,
        "Data Governance",
    );
    assert.deepEqual(
        normalizeAppInput(appInput({ category: " general " })).category,
        "General",
    );
    assert.throws(
        () => normalizeAppInput(appInput({ category: "Personal" })),
        (error) => {
            assert.equal(error.status, 400);
            assert.match(error.message, /App category is invalid/);
            return true;
        },
    );
    assert.throws(
        () => normalizeAppInput(appInput({ category: "" })),
        (error) => {
            assert.equal(error.status, 400);
            assert.match(error.message, /App category is required/);
            return true;
        },
    );
});

test("normalizes legacy stored app categories without dropping apps", () => {
    assert.equal(
        normalizeStoredApp(storedApp({ category: "Personal" }))?.category,
        "General",
    );
    assert.equal(
        normalizeStoredApp(storedApp({ category: "data governance" }))
            ?.category,
        "Data Governance",
    );
    assert.equal(
        normalizeStoredApp(storedApp({ category: "  risk  " }))?.category,
        "Risk",
    );
    assert.equal(
        normalizeStoredApp(storedApp({ category: undefined }))?.category,
        "General",
    );
});

test("state normalization flags legacy non-canonical categories", () => {
    const normalized = normalizeState({
        catalog: {
            seeded: true,
            apps: [storedApp({ category: "Personal" })],
        },
    });
    assert.equal(normalized.changed, true);
    assert.equal(normalized.state.catalog.apps.length, 1);
    assert.equal(normalized.state.catalog.apps[0].category, "General");
});

test("exposes the canonical category registry route", async () => {
    const routes = createAppCategoryRoutes({
        requireSession: async () => ({ userId: "admin" }),
    });
    assert.equal(routes.length, 1);
    assert.equal(routes[0].method, "GET");
    assert.equal(routes[0].path, "/api/app-categories");
    let status;
    let payload;
    const response = {
        writeHead: (code) => {
            status = code;
        },
        end: (body) => {
            payload = JSON.parse(body);
        },
    };
    await routes[0].handler({ req: { headers: {} }, res: response });
    assert.equal(status, 200);
    assert.equal(payload.defaultCategory, "General");
    assert.ok(payload.categories.length > 0);
    assert.deepEqual(getAppCategoryRegistry(), payload);
});
