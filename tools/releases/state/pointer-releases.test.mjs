import assert from "node:assert/strict";
import test from "node:test";
import { promoteProjectRelease } from "./promote-release.mjs";
import { rollbackProjectRelease } from "./rollback-release.mjs";
import {
    approverTeams,
    buildCatalogueCandidate,
    buildPointerCandidate,
    coreMaintainerTeams,
    hasTeamAccess,
    teamsForSession,
    withPointerCandidate,
} from "./release-state-access.mjs";
import {
    NOW,
    descriptorByRelease,
    fixtureContext,
    session,
} from "./release-test-helpers.mjs";

const ANALYST = ["team-investment-research"];

function input(state, context, overrides = {}) {
    return {
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.2.0",
        expectedRevision: 1,
        session: session("analyst", ANALYST),
        nowIso: NOW,
        ...overrides,
    };
}

test("authorization helpers and pointer/catalogue candidates", () => {
    assert.deepEqual(teamsForSession(undefined), []);
    assert.deepEqual(teamsForSession({ teams: ["team-b", "", "team-a", 7] }), [
        "team-b",
        "team-a",
    ]);
    assert.equal(
        hasTeamAccess({ teams: ["team-b"] }, ["team-a", "team-b"]),
        true,
    );
    assert.equal(hasTeamAccess(undefined, undefined), false);
    assert.deepEqual(
        approverTeams(
            { releaseApprovers: { development: ["team-a"] } },
            "development",
        ),
        ["team-a"],
    );
    assert.deepEqual(
        coreMaintainerTeams(
            new Map([
                [
                    "core",
                    { domainId: "core", maintainers: ["team-core-review"] },
                ],
            ]),
        ),
        ["team-core-review"],
    );
    const pointer = buildPointerCandidate({
        pointer: { releaseId: "release-1" },
        environment: "development",
        projectId: "issuer-research",
        releaseId: "release-2",
        revision: 2,
        session: { user: { id: "alice" }, teams: ["team-b", "team-a"] },
        nowIso: NOW,
        reason: "Promote fix",
    });
    assert.equal(pointer.previousReleaseId, "release-1");
    assert.equal(pointer.updatedBy, "alice");
    assert.deepEqual(pointer.approvedBy, ["team-a", "team-b"]);
    assert.equal(pointer.reason, "Promote fix");
    const pointers = [{ projectId: "beta" }, { projectId: "alpha" }];
    const next = { projectId: "alpha", releaseId: "release-2" };
    assert.deepEqual(withPointerCandidate(pointers, 1, next), [
        { projectId: "beta" },
        next,
    ]);
    assert.deepEqual(
        withPointerCandidate(pointers, 1, next, { sort: true }).map(
            (p) => p.projectId,
        ),
        ["alpha", "beta"],
    );
    const state = {
        releases: { seeded: true, descriptors: [] },
        releasePointers: { seeded: true, environments: {} },
        catalogues: {
            seeded: true,
            snapshots: { development: { catalogueRevision: 4 } },
        },
        disabledWidgets: { seeded: true, entries: [] },
        releaseAudit: { seeded: true, entries: [] },
    };
    assert.equal(
        buildCatalogueCandidate({
            state,
            environment: "development",
            pointers: [],
            nowIso: NOW,
        }).revision,
        5,
    );
    assert.equal(
        buildCatalogueCandidate({
            state,
            environment: "development",
            pointers: [],
            disabledEntries: [],
            nowIso: NOW,
            revision: 9,
        }).revision,
        9,
    );
});

test("promotion updates one project pointer and catalogue", () => {
    const { state, context } = fixtureContext();
    const beforePortfolio = structuredClone(
        state.releasePointers.environments.development.pointers.find(
            (p) => p.projectId === "portfolio-exposure",
        ),
    );
    const promoted = promoteProjectRelease(
        input(state, context, {
            releaseId: "issuer-research-1.3.0",
            reason: "Promote pilot build",
        }),
    );
    assert.equal(promoted.ok, true);
    assert.equal(promoted.pointer.releaseId, "issuer-research-1.3.0");
    assert.equal(promoted.pointer.revision, 2);
    assert.equal(promoted.pointer.previousReleaseId, "issuer-research-1.2.0");
    assert.equal(promoted.catalogue.catalogueRevision, 2);
    assert.equal(
        promoted.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).version,
        "1.3.0",
    );
    assert.deepEqual(
        state.releasePointers.environments.development.pointers.find(
            (p) => p.projectId === "portfolio-exposure",
        ),
        beforePortfolio,
    );
    assert.equal(state.releaseAudit.entries.at(-1).action, "promote");
});

test("promotion validates environment, project, approval, revision and compatibility", () => {
    const { state, context, configuration } = fixtureContext();
    const base = input(state, context);
    assert.equal(
        promoteProjectRelease({ ...base, environment: "" }).status,
        400,
    );
    assert.equal(
        promoteProjectRelease({ ...base, projectId: "missing-project" }).status,
        404,
    );
    assert.equal(
        promoteProjectRelease({ ...base, environment: "production" }).status,
        400,
    );
    assert.equal(
        promoteProjectRelease({
            ...base,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    assert.equal(
        promoteProjectRelease({ ...base, expectedRevision: -1 }).status,
        400,
    );
    assert.equal(promoteProjectRelease({ ...base, releaseId: "" }).status, 400);
    assert.equal(
        promoteProjectRelease({ ...base, releaseId: "missing" }).status,
        404,
    );
    assert.equal(
        promoteProjectRelease(input(state, context, { expectedRevision: 0 }))
            .status,
        409,
    );
    assert.equal(
        promoteProjectRelease(
            input(state, context, {
                projectId: "portfolio-exposure",
                releaseId: "portfolio-exposure-1.1.0",
            }),
        ).status,
        403,
    );
    const incompatibleState = structuredClone(state);
    const incompatible = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.2.0",
        ),
    );
    incompatible.widgets[0].hostContractRange = "^9.0.0";
    incompatibleState.releases.descriptors =
        incompatibleState.releases.descriptors.map((descriptor) =>
            descriptor.projectId === "issuer-research" &&
            descriptor.releaseId === "issuer-research-1.2.0"
                ? incompatible
                : descriptor,
        );
    assert.match(
        promoteProjectRelease({ ...base, state: incompatibleState }).error,
        /^Release descriptor is not compatible with the host:/,
    );
    const noPointerState = structuredClone(state);
    noPointerState.releasePointers.environments.development.pointers = [];
    assert.equal(
        promoteProjectRelease({ ...base, state: noPointerState }).error,
        "Release pointer does not exist; expectedRevision must be 0.",
    );
});

test("rollback restores only the failed project and validates the transition", () => {
    const { state, context } = fixtureContext();
    const analyst = session("analyst", ANALYST);
    assert.equal(
        promoteProjectRelease(
            input(state, context, {
                releaseId: "issuer-research-1.3.0",
                session: analyst,
            }),
        ).ok,
        true,
    );
    const rollback = (overrides = {}) =>
        rollbackProjectRelease(
            input(state, context, {
                expectedRevision: 2,
                failedReleaseId: "issuer-research-1.3.0",
                session: analyst,
                ...overrides,
            }),
        );
    assert.equal(
        rollback({ failedReleaseId: "issuer-research-1.2.0" }).status,
        409,
    );
    assert.equal(rollback({ expectedRevision: 1 }).status, 409);
    const rolledBack = rollback({ reason: "Smoke test regression" });
    assert.equal(rolledBack.ok, true);
    assert.equal(rolledBack.pointer.releaseId, "issuer-research-1.2.0");
    assert.equal(rolledBack.pointer.revision, 3);
    assert.equal(
        rolledBack.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).version,
        "1.2.0",
    );
    assert.equal(state.releaseAudit.entries.at(-1).action, "rollback");
    assert.equal(
        rollbackProjectRelease(
            input(state, context, { projectId: "missing-project" }),
        ).status,
        404,
    );
    assert.equal(
        rollbackProjectRelease(
            input(state, context, {
                session: session("outsider", ["team-core"]),
            }),
        ).status,
        403,
    );
    const fresh = fixtureContext();
    const noPointerState = structuredClone(fresh.state);
    noPointerState.releasePointers.environments.development.pointers = [];
    assert.equal(
        rollbackProjectRelease(input(noPointerState, fresh.context)).error,
        'No release pointer exists for project "issuer-research" in development.',
    );
    assert.equal(
        rollbackProjectRelease(input(fresh.state, fresh.context)).error,
        'Project "issuer-research" has no previous release to restore in development.',
    );
});
