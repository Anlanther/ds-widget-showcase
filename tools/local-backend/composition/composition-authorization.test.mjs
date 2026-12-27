import assert from "node:assert/strict";
import test from "node:test";
import { authorizeCompositionWrite } from "./composition-authorization.mjs";

const REGISTRY = new Map([
    [
        "issuer-research",
        {
            projectId: "issuer-research",
            maintainers: ["team-investment-research"],
            reviewers: ["team-reviewers"],
        },
    ],
    [
        "portfolio-exposure",
        {
            projectId: "portfolio-exposure",
            maintainers: ["team-portfolio-management"],
            reviewers: [],
        },
    ],
]);

function session(teams) {
    return { user: { id: "user" }, teams };
}

test("composition writes require a registered owner project", () => {
    assert.deepEqual(
        authorizeCompositionWrite({
            session: session(["team-investment-research"]),
            registry: REGISTRY,
            existing: undefined,
            nextOwnerProjectId: undefined,
        }),
        {
            ok: false,
            status: 400,
            error: "Composition requires an ownerProjectId.",
            errors: [],
        },
    );
    assert.equal(
        authorizeCompositionWrite({
            session: session(["team-investment-research"]),
            registry: REGISTRY,
            existing: undefined,
            nextOwnerProjectId: "missing-project",
        }).error,
        'ownerProjectId "missing-project" is not registered in configuration/projects.',
    );
});

test("composition writes and owner transfers require maintainer or reviewer teams", () => {
    assert.deepEqual(
        authorizeCompositionWrite({
            session: session(["team-reviewers"]),
            registry: REGISTRY,
            existing: {
                workflowId: "research-workspace",
                ownerProjectId: "issuer-research",
            },
            nextOwnerProjectId: "issuer-research",
        }),
        { ok: true },
    );
    assert.equal(
        authorizeCompositionWrite({
            session: session(["team-portfolio-management"]),
            registry: REGISTRY,
            existing: {
                workflowId: "research-workspace",
                ownerProjectId: "issuer-research",
            },
            nextOwnerProjectId: "issuer-research",
        }).error,
        'Editing a "issuer-research" composition requires a project maintainer or reviewer team.',
    );
    assert.equal(
        authorizeCompositionWrite({
            session: session(["team-investment-research"]),
            registry: REGISTRY,
            existing: {
                workflowId: "research-workspace",
                ownerProjectId: "issuer-research",
            },
            nextOwnerProjectId: "portfolio-exposure",
        }).error,
        'Transferring this composition to "portfolio-exposure" requires a maintainer or reviewer team for that project.',
    );
});
