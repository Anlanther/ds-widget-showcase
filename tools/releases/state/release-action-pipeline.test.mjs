import assert from "node:assert/strict";
import test from "node:test";
import {
    approverTeams,
    buildCatalogueCandidate,
    buildPointerCandidate,
    candidatePointers,
    commitPointer,
    coreMaintainerTeams,
    hasTeamAccess,
    teamsForSession,
} from "./release-action-pipeline.mjs";

test("session authorization helpers filter teams and resolve approver teams", () => {
    assert.deepEqual(teamsForSession(undefined), []);
    assert.deepEqual(teamsForSession({ teams: ["team-b", "", "team-a", 7] }), [
        "team-b",
        "team-a",
    ]);
    assert.equal(hasTeamAccess({ teams: ["team-b"] }, ["team-a", "team-b"]), true);
    assert.equal(hasTeamAccess({ teams: [] }, ["team-a"]), false);
    assert.equal(hasTeamAccess(undefined, undefined), false);
    assert.deepEqual(
        approverTeams({ releaseApprovers: { development: ["team-a"] } }, "development"),
        ["team-a"],
    );
    assert.deepEqual(approverTeams({}, "preview"), []);
    const registry = new Map([
        ["other", { domainId: "other", maintainers: ["team-other"] }],
        ["core", { domainId: "core", maintainers: ["team-core-review"] }],
    ]);
    assert.deepEqual(coreMaintainerTeams(registry), ["team-core-review"]);
    assert.deepEqual(coreMaintainerTeams(new Map()), ["team-core"]);
});

test("pointer candidates record actor, sorted teams and optional reason", () => {
    const pointer = buildPointerCandidate({
        pointer: { releaseId: "release-1" },
        environment: "development",
        projectId: "issuer-research",
        releaseId: "release-2",
        revision: 2,
        session: { user: { id: "alice" }, teams: ["team-b", "team-a"] },
        nowIso: "2026-12-25T12:00:00.000Z",
        reason: "Promote fix",
    });
    assert.deepEqual(pointer, {
        environment: "development",
        projectId: "issuer-research",
        releaseId: "release-2",
        revision: 2,
        previousReleaseId: "release-1",
        updatedAt: "2026-12-25T12:00:00.000Z",
        updatedBy: "alice",
        approvedBy: ["team-a", "team-b"],
        reason: "Promote fix",
    });
    const fresh = buildPointerCandidate({
        pointer: undefined,
        environment: "preview",
        projectId: "issuer-research",
        releaseId: "release-1",
        revision: 1,
        session: undefined,
        nowIso: "2026-12-25T12:00:00.000Z",
        reason: " ",
    });
    assert.equal(fresh.previousReleaseId, null);
    assert.equal(fresh.updatedBy, "unknown");
    assert.equal(Object.hasOwn(fresh, "reason"), false);
});

test("candidate pointers replace or append and commit sorts only when requested", () => {
    const pointers = [{ projectId: "beta" }, { projectId: "alpha" }];
    const next = { projectId: "alpha", releaseId: "release-2" };
    assert.deepEqual(candidatePointers(pointers, 1, next), [
        { projectId: "beta" },
        next,
    ]);
    assert.deepEqual(candidatePointers(pointers, -1, next), [...pointers, next]);

    const sorted = structuredClone(pointers);
    commitPointer(sorted, 1, next, { sort: true });
    assert.deepEqual(
        sorted.map((pointer) => pointer.projectId),
        ["alpha", "beta"],
    );
    const unsorted = structuredClone(pointers);
    commitPointer(unsorted, -1, { projectId: "gamma" });
    assert.deepEqual(
        unsorted.map((pointer) => pointer.projectId),
        ["beta", "alpha", "gamma"],
    );
});

test("catalogue candidates bump revisions unless an explicit revision is given", () => {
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
    const bumped = buildCatalogueCandidate({
        state,
        environment: "development",
        pointers: [],
        hostProfile: undefined,
        nowIso: "2026-12-25T12:00:00.000Z",
    });
    assert.deepEqual(bumped.errors, []);
    assert.equal(bumped.revision, 5);
    assert.equal(bumped.snapshot.catalogueRevision, 5);
    assert.equal(bumped.snapshot.generatedAt, "2026-12-25T12:00:00.000Z");

    const explicit = buildCatalogueCandidate({
        state,
        environment: "development",
        pointers: [],
        disabledEntries: [],
        hostProfile: undefined,
        nowIso: "2026-12-25T12:00:00.000Z",
        revision: 9,
    });
    assert.equal(explicit.revision, 9);
    assert.equal(explicit.snapshot.catalogueRevision, 9);
});
