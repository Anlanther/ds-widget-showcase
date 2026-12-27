import assert from "node:assert/strict";
import test from "node:test";
import {
    compositionDefinitions,
    ensureCompositionState,
    findCompositionDefinition,
    findCompositionPublication,
    getCatalogApps,
    hasTeamAccess,
    isWorkflowMaintainer,
    publicationsForEnvironment,
    teamsForSession,
    workflowMaintainerProjects,
    workflowMaintainerTeams,
} from "./composition-records.mjs";

test("composition state accessors create and repair state records", () => {
    const state = {};
    ensureCompositionState(state);
    assert.deepEqual(state.compositions, { seeded: true, definitions: [] });
    assert.deepEqual(state.compositionPublications, {
        seeded: true,
        environments: {},
    });
    assert.deepEqual(publicationsForEnvironment(state, "development"), []);
    assert.deepEqual(state.compositionPublications.environments.development, {
        environment: "development",
        publications: [],
    });
    state.compositionPublications.environments.preview = {
        environment: "preview",
        publications: "bad",
    };
    assert.deepEqual(publicationsForEnvironment(state, "preview"), []);
    assert.equal(
        findCompositionDefinition(state, "missing-workflow"),
        undefined,
    );
    assert.equal(
        findCompositionPublication(state, "development", "missing-workflow"),
        undefined,
    );
});

test("composition definitions and publications are found by id", () => {
    const state = {
        compositions: {
            seeded: true,
            definitions: [{ workflowId: "research" }],
        },
        compositionPublications: {
            seeded: true,
            environments: {
                development: {
                    environment: "development",
                    publications: [
                        { workflowId: "research", publicationRevision: 2 },
                    ],
                },
            },
        },
    };
    assert.deepEqual(compositionDefinitions(state), [
        { workflowId: "research" },
    ]);
    assert.deepEqual(findCompositionDefinition(state, "research"), {
        workflowId: "research",
    });
    assert.equal(
        findCompositionPublication(state, "development", "research")
            .publicationRevision,
        2,
    );
});

test("team helpers derive workflow maintainer access and projects", () => {
    assert.deepEqual(teamsForSession(undefined), []);
    assert.deepEqual(teamsForSession({ teams: ["team-b", "", "team-a", 7] }), [
        "team-b",
        "team-a",
    ]);
    assert.equal(hasTeamAccess({ teams: ["team-a"] }, ["team-b", "team-a"]), true);
    assert.equal(hasTeamAccess(undefined, undefined), false);
    assert.deepEqual(
        workflowMaintainerTeams({
            maintainers: ["team-a", "team-b"],
            reviewers: ["team-b", "team-c"],
        }),
        ["team-a", "team-b", "team-c"],
    );
    const record = {
        maintainers: ["team-a"],
        reviewers: ["team-b"],
    };
    assert.equal(isWorkflowMaintainer({ teams: ["team-b"] }, record), true);
    assert.equal(isWorkflowMaintainer({ teams: ["team-c"] }, record), false);
    const registry = new Map([
        [
            "research-workspace",
            { projectId: "research-workspace", maintainers: ["team-a"] },
        ],
        [
            "research-task-routing",
            { projectId: "research-task-routing", reviewers: ["team-b"] },
        ],
        [
            "portfolio",
            { projectId: "portfolio", maintainers: ["team-c"] },
        ],
    ]);
    assert.deepEqual(
        workflowMaintainerProjects(registry, { teams: ["team-b", "team-a"] }),
        ["research-task-routing", "research-workspace"],
    );
});

test("catalog app lookup tolerates missing or malformed catalogs", () => {
    assert.deepEqual(getCatalogApps({ catalog: { apps: [{ id: "one" }] } }), [
        { id: "one" },
    ]);
    assert.deepEqual(getCatalogApps({ catalog: { apps: "bad" } }), []);
    assert.deepEqual(getCatalogApps({}), []);
});
