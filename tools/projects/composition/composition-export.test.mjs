import assert from "node:assert/strict";
import test from "node:test";
import {
    COMPOSITION_EXPORT_KIND,
    COMPOSITION_EXPORT_VERSION,
    createCompositionExport,
    sameCompositionContent,
    validateCompositionExportDocument,
} from "./composition-export.mjs";

const NOW = "2026-12-25T12:00:00.000Z";

function definition(overrides = {}) {
    return {
        schemaVersion: 1,
        workflowId: "research-task-routing",
        appId: "builtin:research-task-routing",
        ownerProjectId: "research-task-routing",
        workspaces: [
            {
                key: "screening",
                widgetTypes: ["security-search", "credit-ratings"],
                placements: [
                    {
                        placementId: "b1000000-0000-4000-8000-000000000001",
                        widgetType: "security-search",
                        x: 0,
                        y: 0,
                        cols: 4,
                        rows: 5,
                    },
                ],
                requiredLinks: [],
            },
        ],
        revision: 3,
        updatedAt: NOW,
        ...overrides,
    };
}

test("composition exports are versioned and strip local revision metadata", () => {
    const exported = createCompositionExport(definition(), {
        exportedAt: NOW,
    });
    assert.equal(exported.kind, COMPOSITION_EXPORT_KIND);
    assert.equal(exported.exportVersion, COMPOSITION_EXPORT_VERSION);
    assert.equal(exported.workflowId, "research-task-routing");
    assert.equal(exported.revision, 3);
    assert.equal(exported.exportedAt, NOW);
    assert.equal("revision" in exported.definition, false);
    assert.equal("updatedAt" in exported.definition, false);
    const validated = validateCompositionExportDocument(exported);
    assert.deepEqual(validated.errors, []);
    assert.equal(validated.workflowId, "research-task-routing");
    assert.equal(validated.definition.appId, "builtin:research-task-routing");
});

test("composition imports reject unsupported versions and mismatched workflow IDs", () => {
    const exported = createCompositionExport(definition(), {
        exportedAt: NOW,
    });
    const newer = { ...exported, exportVersion: 2 };
    assert.ok(
        validateCompositionExportDocument(newer).errors.some((error) =>
            error.includes("Unsupported composition export version"),
        ),
    );
    const mismatched = { ...exported, workflowId: "another-workflow" };
    assert.ok(
        validateCompositionExportDocument(mismatched).errors.some((error) =>
            error.includes("must match definition.workflowId"),
        ),
    );
    assert.ok(
        validateCompositionExportDocument({}).errors.some((error) =>
            error.includes("kind must be"),
        ),
    );
});

test("unchanged composition content compares independently of revision metadata", () => {
    const first = definition();
    const second = {
        ...definition({ revision: 9, updatedAt: "2026-12-26T00:00:00.000Z" }),
        workspaces: structuredClone(first.workspaces),
    };
    assert.equal(sameCompositionContent(first, second), true);
    assert.equal(
        sameCompositionContent(first, {
            ...second,
            ownerProjectId: "client-reporting",
        }),
        false,
    );
});
