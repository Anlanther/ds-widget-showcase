import assert from "node:assert/strict";
import test from "node:test";
import { promoteProjectRelease } from "./promote-release.mjs";
import {
    NOW,
    descriptorByRelease,
    fixtureContext,
    session,
} from "./release-test-helpers.mjs";

test("promotion updates one project pointer and catalogue without touching another project", () => {
    const { state, context } = fixtureContext();
    const beforePortfolio = structuredClone(
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "portfolio-exposure",
        ),
    );
    const beforeCatalogue = state.catalogues.snapshots.development;
    assert.equal(beforeCatalogue.catalogueRevision, 1);

    const promoted = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.3.0",
        expectedRevision: 1,
        reason: "Promote pilot build",
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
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
    const afterPortfolio =
        state.releasePointers.environments.development.pointers.find(
            (pointer) => pointer.projectId === "portfolio-exposure",
        );
    assert.deepEqual(afterPortfolio, beforePortfolio);
    assert.equal(
        state.catalogues.snapshots.development.entries.find(
            (entry) => entry.widgetType === "portfolio-exposure",
        ).version,
        "1.1.0",
    );
    assert.equal(state.releaseAudit.entries.at(-1).action, "promote");

    const stale = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.2.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(stale.ok, false);
    assert.equal(stale.status, 409);

    const denied = promoteProjectRelease({
        state,
        ...context,
        environment: "development",
        projectId: "portfolio-exposure",
        releaseId: "portfolio-exposure-1.1.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    });
    assert.equal(denied.ok, false);
    assert.equal(denied.status, 403);
});

test("promotion validates environment, project, approval, revision and compatibility", () => {
    const { state, context, configuration } = fixtureContext();
    const baseInput = {
        state,
        ...context,
        environment: "development",
        projectId: "issuer-research",
        releaseId: "issuer-research-1.2.0",
        expectedRevision: 1,
        session: session("analyst", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(promoteProjectRelease({ ...baseInput, environment: "" }), {
        ok: false,
        status: 400,
        error: "Release environment is required.",
    });
    assert.deepEqual(
        promoteProjectRelease({ ...baseInput, projectId: "missing-project" }),
        { ok: false, status: 404, error: 'Unknown project "missing-project".' },
    );
    assert.deepEqual(
        promoteProjectRelease({
            ...baseInput,
            environment: "production",
        }),
        {
            ok: false,
            status: 400,
            error: 'Project "issuer-research" does not support environment "production".',
        },
    );
    assert.equal(
        promoteProjectRelease({
            ...baseInput,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    assert.equal(
        promoteProjectRelease({ ...baseInput, expectedRevision: -1 }).error,
        "expectedRevision must be a non-negative integer.",
    );
    assert.equal(
        promoteProjectRelease({ ...baseInput, releaseId: "" }).error,
        "releaseId is required.",
    );
    assert.equal(
        promoteProjectRelease({ ...baseInput, releaseId: "missing" }).status,
        404,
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
    const incompatibleResult = promoteProjectRelease({
        ...baseInput,
        state: incompatibleState,
    });
    assert.equal(incompatibleResult.status, 400);
    assert.match(
        incompatibleResult.error,
        /^Release descriptor is not compatible with the host:/,
    );

    const noPointerState = structuredClone(state);
    noPointerState.releasePointers.environments.development.pointers = [];
    assert.equal(
        promoteProjectRelease({
            ...baseInput,
            state: noPointerState,
            expectedRevision: 1,
        }).error,
        "Release pointer does not exist; expectedRevision must be 0.",
    );
});
