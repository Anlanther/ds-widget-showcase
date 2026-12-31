import assert from "node:assert/strict";
import test from "node:test";
import {
    canonicalAppCategoryLabel,
    readAppCategoryRegistry,
    resolveAppCategory,
    validateAppCategoryRegistry,
} from "./app-categories.mjs";
import {
    loadConfiguredAppSeeds,
    validateConfiguredAppSeed,
} from "./app-seeds.mjs";

const CANONICAL_LABELS = [
    "Analytics",
    "Workflow",
    "Reporting",
    "Data Governance",
    "Finance",
    "Risk",
    "People",
    "Portfolio",
    "Regulatory",
    "Research",
    "Trading",
    "Treasury",
    "Messaging",
    "Developer tools",
    "Assistant",
    "General",
];

function validSeed(overrides = {}) {
    return {
        id: "builtin:example",
        slug: "example",
        ownerProjectId: "showcase-examples",
        name: "Example",
        description: "Example app",
        category: "Risk",
        tags: ["example"],
        icon: "grid",
        iconTone: "primary",
        workspaces: [
            {
                key: "main",
                label: "Main",
                icon: "grid",
                description: "Main workspace",
                widgetTypes: [],
            },
        ],
        ...overrides,
    };
}

function validRegistry(overrides = {}) {
    return {
        schemaVersion: 1,
        defaultCategory: "General",
        categories: [
            { id: "general", label: "General", accentTone: "neutral" },
            { id: "risk", label: "Risk", accentTone: "red" },
        ],
        ...overrides,
    };
}

test("loads the canonical app category registry", () => {
    const { registry, errors } = readAppCategoryRegistry();
    assert.deepEqual(errors, []);
    assert.ok(registry);
    assert.equal(registry.defaultCategory, "General");
    const labels = registry.categories.map((category) => category.label);
    for (const label of CANONICAL_LABELS) {
        assert.ok(labels.includes(label), `missing category label ${label}`);
    }
    assert.equal(resolveAppCategory(registry, " risk ")?.label, "Risk");
    assert.equal(
        canonicalAppCategoryLabel(registry, "data governance"),
        "Data Governance",
    );
    assert.equal(
        registry.categories.find((category) => category.label === "General")
            ?.accentTone,
        "neutral",
    );
    assert.equal(
        new Set(registry.categories.map((category) => category.accentTone))
            .size,
        registry.categories.length,
    );
});

test("rejects invalid app category registry payloads", () => {
    assert.match(
        validateAppCategoryRegistry(null).errors[0],
        /must be a JSON object/,
    );
    assert.ok(
        validateAppCategoryRegistry(
            validRegistry({ schemaVersion: 2 }),
        ).errors.some((error) => /schemaVersion must be 1/.test(error)),
    );
    assert.ok(
        validateAppCategoryRegistry(
            validRegistry({ defaultCategory: "Unknown" }),
        ).errors.some((error) => /defaultCategory/.test(error)),
    );
    const duplicateLabels = validateAppCategoryRegistry(
        validRegistry({
            categories: [
                { id: "risk", label: "Risk", accentTone: "red" },
                { id: "risk-2", label: " risk ", accentTone: "amber" },
            ],
        }),
    );
    assert.ok(
        duplicateLabels.errors.some((error) =>
            /Duplicate category label/.test(error),
        ),
    );
    const invalidKeys = validateAppCategoryRegistry(
        validRegistry({
            categories: [
                { id: "Risk", label: "Risk", accentTone: "red accent" },
            ],
        }),
    );
    assert.ok(
        invalidKeys.errors.some((error) =>
            /id must be a kebab-case/.test(error),
        ),
    );
    assert.ok(
        invalidKeys.errors.some((error) =>
            /accentTone must be a kebab-case/.test(error),
        ),
    );
    assert.equal(invalidKeys.registry, undefined);
});

test("validates app seeds against canonical categories", () => {
    const { registry } = readAppCategoryRegistry();
    assert.deepEqual(
        validateConfiguredAppSeed(validSeed(), "example", registry),
        [],
    );
    assert.deepEqual(
        validateConfiguredAppSeed(
            validSeed({ category: " risk " }),
            "example",
            registry,
        ),
        [],
    );
    assert.ok(
        validateConfiguredAppSeed(
            validSeed({ category: "Personal" }),
            "example",
            registry,
        ).some((error) => /must be a canonical category/.test(error)),
    );
    assert.ok(
        validateConfiguredAppSeed(
            validSeed({ category: "" }),
            "example",
            registry,
        ).some((error) => /non-empty string/.test(error)),
    );
});

test("loads configured app seeds with canonical categories", () => {
    const { apps, errors } = loadConfiguredAppSeeds();
    assert.deepEqual(errors, []);
    assert.ok(apps.length > 0);
    const { registry } = readAppCategoryRegistry();
    const labels = new Set(
        registry.categories.map((category) => category.label),
    );
    for (const app of apps) {
        assert.ok(
            labels.has(app.category),
            `non-canonical category ${app.category}`,
        );
    }
    assert.equal(
        apps.find((app) => app.slug === "analytics-workbench")?.category,
        "Analytics",
    );
});
