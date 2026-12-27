import { runUrl } from "../repository/git.mjs";

export function deploymentRunMetadata(env = {}) {
    return {
        repository: env["GITHUB_REPOSITORY"] ?? null,
        workflow: env["GITHUB_WORKFLOW"] ?? null,
        runId: env["GITHUB_RUN_ID"] ?? null,
        runNumber: env["GITHUB_RUN_NUMBER"] ?? null,
        runAttempt: env["GITHUB_RUN_ATTEMPT"] ?? null,
        actor: env["GITHUB_ACTOR"] ?? null,
        ref: env["GITHUB_REF"] ?? null,
        sha: env["GITHUB_SHA"] ?? null,
        runUrl: runUrl(env) ?? null,
    };
}
