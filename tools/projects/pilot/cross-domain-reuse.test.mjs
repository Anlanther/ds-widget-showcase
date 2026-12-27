import assert from "node:assert/strict";
import test from "node:test";
import {
    summarizeCrossDomainReuse,
    validateCrossDomainReuse,
} from "./cross-domain-reuse.mjs";

function registry() {
    return new Map([
        [
            "issuer-research",
            {
                sharedPackages: [
                    { supportedConsumers: ["issuer-research", "other"] },
                    { supportedConsumers: ["issuer-research"] },
                ],
            },
        ],
    ]);
}

test("summarizes cross-domain reuse and handles empty inputs", () => {
    assert.deepEqual(
        summarizeCrossDomainReuse({
            definitions: [],
            inventory: {},
            registry: undefined,
        }),
        {
            workflowsTotal: 0,
            crossDomainWorkflows: 0,
            crossDomainPlacements: 0,
            widgetTypesReusedAcrossWorkflows: 0,
            sharedPackagesWithMultipleConsumers: 0,
        },
    );
    const summary = summarizeCrossDomainReuse({
        definitions: [
            {
                workflowId: "first",
                ownerProjectId: "issuer-research",
                workspaces: [
                    {
                        placements: [
                            { widgetType: "security-search" },
                            { widgetType: "portfolio-exposure" },
                        ],
                    },
                ],
            },
            {
                workflowId: "second",
                ownerProjectId: "portfolio-exposure",
                workspaces: [
                    { placements: [{ widgetType: "security-search" }] },
                ],
            },
        ],
        inventory: {
            widgets: [
                {
                    projectId: "issuer-research",
                    metadata: { type: "security-search" },
                },
                {
                    projectId: "portfolio-exposure",
                    metadata: { type: "portfolio-exposure" },
                },
            ],
        },
        registry: registry(),
    });
    assert.deepEqual(summary, {
        workflowsTotal: 2,
        crossDomainWorkflows: 1,
        crossDomainPlacements: 2,
        widgetTypesReusedAcrossWorkflows: 1,
        sharedPackagesWithMultipleConsumers: 1,
    });
});

test("validates recorded cross-domain reuse counts and staleness", () => {
    assert.deepEqual(
        validateCrossDomainReuse(undefined, { definitions: [] }),
        [],
    );
    assert.deepEqual(validateCrossDomainReuse("bad", { definitions: [] }), [
        "metrics.crossDomainReuse must be an object.",
    ]);
    const definitions = [
        {
            workflowId: "first",
            ownerProjectId: "issuer-research",
            workspaces: [{ placements: [{ widgetType: "security-search" }] }],
        },
    ];
    const inventory = {
        widgets: [
            {
                projectId: "issuer-research",
                metadata: { type: "security-search" },
            },
        ],
    };
    const errors = validateCrossDomainReuse(
        {
            workflowsTotal: -1,
            crossDomainWorkflows: 99,
            crossDomainPlacements: 0,
            widgetTypesReusedAcrossWorkflows: 0,
            sharedPackagesWithMultipleConsumers: 0,
        },
        { definitions, inventory, registry: registry() },
    );
    assert.deepEqual(errors, [
        "metrics.crossDomainReuse.workflowsTotal must be a non-negative integer.",
        "metrics.crossDomainReuse.crossDomainWorkflows is stale: recorded 99, computed 0.",
        "metrics.crossDomainReuse.sharedPackagesWithMultipleConsumers is stale: recorded 0, computed 1.",
    ]);
});
