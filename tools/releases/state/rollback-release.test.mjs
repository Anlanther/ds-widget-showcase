import assert from "node:assert/strict";
import test from "node:test";
import { promoteProjectRelease } from "./promote-release.mjs";
import { rollbackProjectRelease } from "./rollback-release.mjs";
import { NOW, fixtureContext, session } from "./release-test-helpers.mjs";

test("rollback restores only the failed project and stale rollbacks are rejected", () => {
    const { state, context } = fixtureContext();
    const analyst = session("analyst", ["team-investment-research"]);
    const promoted = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.3.0",
        expectedRevision: 1,
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(promoted.ok, true);
    const beforeOtherPointer = structuredClone(
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "showcase-examples",
        ),
    );

    const wrongFailedRelease = rollbackProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 2,
        failedReleaseId: "issuer-research-1.2.0",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(wrongFailedRelease.ok, false);
    assert.equal(wrongFailedRelease.status, 409);

    const staleRollback = rollbackProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 1,
        failedReleaseId: "issuer-research-1.3.0",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(staleRollback.ok, false);
    assert.equal(staleRollback.status, 409);

    const rolledBack = rollbackProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 2,
        failedReleaseId: "issuer-research-1.3.0",
        reason: "Smoke test regression",
        session: analyst,
        nowIso: NOW,
    });
    assert.equal(rolledBack.ok, true);
    assert.equal(rolledBack.pointer.releaseId, "issuer-research-1.2.0");
    assert.equal(rolledBack.pointer.revision, 3);
    assert.equal(rolledBack.pointer.previousReleaseId, "issuer-research-1.3.0");
    assert.equal(
        rolledBack.catalogue.entries.find(
            (entry) => entry.widgetType === "security-search",
        ).version,
        "1.2.0",
    );
    assert.equal(rolledBack.catalogue.catalogueRevision, 3);
    const otherPointer =
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "showcase-examples",
        );
    assert.deepEqual(otherPointer, beforeOtherPointer);
    assert.equal(state.releaseAudit.entries.at(-1).action, "rollback");
});

test("rollback validates project, approval, revision, failed release and previous release", () => {
    const { state, context } = fixtureContext();
    const baseInput = {
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(
        rollbackProjectRelease({ ...baseInput, projectId: "missing-project" }),
        { ok: false, status: 404, error: 'Unknown project "missing-project".' },
    );
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    assert.equal(
        rollbackProjectRelease({ ...baseInput, expectedRevision: -1 }).error,
        "expectedRevision must be a non-negative integer.",
    );
    const noPointerState = structuredClone(state);
    noPointerState.releasePointers.environments.development.pointers = [];
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            state: noPointerState,
        }).error,
        'No release pointer exists for project "issuer-research" in development.',
    );
    assert.equal(
        rollbackProjectRelease({ ...baseInput, expectedRevision: 2 }).status,
        409,
    );
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            failedReleaseId: "issuer-research-1.0.0",
        }).status,
        409,
    );
    assert.equal(
        rollbackProjectRelease({ ...baseInput }).error,
        'Project "issuer-research" has no previous release to restore in development.',
    );

    const promotedState = structuredClone(state);
    promoteProjectRelease({
        state: promotedState,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.3.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    const missingPreviousState = structuredClone(promotedState);
    missingPreviousState.releases.descriptors =
        missingPreviousState.releases.descriptors.filter(
            (descriptor) =>
                !(
                    descriptor.projectId === "issuer-research" &&
                    descriptor.releaseId === "issuer-research-1.2.0"
                ),
        );
    assert.equal(
        rollbackProjectRelease({
            ...baseInput,
            state: missingPreviousState,
            expectedRevision: 2,
            failedReleaseId: "issuer-research-1.3.0",
        }).error,
        'Previous release "issuer-research-1.2.0" for project "issuer-research" is not available.',
    );
    const incompatibleState = structuredClone(promotedState);
    incompatibleState.releases.descriptors =
        incompatibleState.releases.descriptors.map((descriptor) => {
            if (
                descriptor.projectId === "issuer-research" &&
                descriptor.releaseId === "issuer-research-1.2.0"
            ) {
                const changed = structuredClone(descriptor);
                changed.widgets[0].hostContractRange = "^9.0.0";
                return changed;
            }
            return descriptor;
        });
    const incompatible = rollbackProjectRelease({
        ...baseInput,
        state: incompatibleState,
        expectedRevision: 2,
        failedReleaseId: "issuer-research-1.3.0",
    });
    assert.equal(incompatible.status, 400);
    assert.match(
        incompatible.error,
        /^Previous release is not compatible with the host:/,
    );
});
