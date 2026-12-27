import assert from "node:assert/strict";
import test from "node:test";
import { registerReleaseDescriptor } from "./register-release.mjs";
import {
    NOW,
    descriptorByRelease,
    fixtureContext,
    session,
} from "./release-test-helpers.mjs";

test("release registration validates descriptor content, team access and immutability", () => {
    const { state, context, configuration } = fixtureContext();
    const baseInput = {
        state,
        ...context,
        session: session("maintainer", ["team-investment-research"]),
        nowIso: NOW,
    };
    assert.deepEqual(
        registerReleaseDescriptor({ ...baseInput, descriptor: null }),
        {
            ok: false,
            status: 400,
            error: "Release descriptor must be a JSON object.",
        },
    );
    assert.deepEqual(
        registerReleaseDescriptor({ ...baseInput, descriptor: {} }),
        {
            ok: false,
            status: 400,
            error: "Release descriptor requires projectId and releaseId.",
        },
    );
    const descriptor = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.0.0",
        ),
    );
    assert.deepEqual(
        registerReleaseDescriptor({
            ...baseInput,
            descriptor: { ...descriptor, projectId: "missing-project" },
            session: session("maintainer", ["team-core"]),
        }),
        {
            ok: false,
            status: 404,
            error: 'Unknown project "missing-project".',
        },
    );
    assert.equal(
        registerReleaseDescriptor({
            ...baseInput,
            descriptor,
            session: session("outsider", ["team-core"]),
        }).status,
        403,
    );
    const invalidDescriptor = structuredClone(descriptor);
    invalidDescriptor.schemaVersion = 2;
    const invalid = registerReleaseDescriptor({
        ...baseInput,
        descriptor: invalidDescriptor,
    });
    assert.equal(invalid.status, 400);
    assert.match(
        invalid.error,
        /^Release descriptor is invalid: schemaVersion must be 1\./,
    );
    assert.equal(
        registerReleaseDescriptor({ ...baseInput, descriptor }).error,
        'Release "issuer-research-1.0.0" for project "issuer-research" already exists and is immutable.',
    );
    const changedDescriptor = structuredClone(descriptor);
    changedDescriptor.buildCommit = "abcdef1234567";
    assert.equal(
        registerReleaseDescriptor({
            ...baseInput,
            descriptor: changedDescriptor,
        }).error,
        'Release "issuer-research-1.0.0" for project "issuer-research" already exists with different content.',
    );

    const newDescriptor = structuredClone(descriptor);
    newDescriptor.releaseId = "issuer-research-9.9.9";
    const beforeAudit = state.releaseAudit.entries.length;
    const registered = registerReleaseDescriptor({
        ...baseInput,
        descriptor: newDescriptor,
    });
    assert.equal(registered.ok, true);
    assert.equal(registered.descriptor, newDescriptor);
    assert.equal(state.releaseAudit.entries.length, beforeAudit + 1);
    const auditEntry = state.releaseAudit.entries.at(-1);
    assert.equal(auditEntry.action, "register-release");
    assert.equal(auditEntry.environment, null);
    assert.equal(auditEntry.projectId, "issuer-research");
    assert.equal(auditEntry.releaseId, "issuer-research-9.9.9");
    assert.equal(auditEntry.actor, "maintainer");
    assert.deepEqual(auditEntry.actorTeams, ["team-investment-research"]);
    assert.equal(auditEntry.at, NOW);
});
