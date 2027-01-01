import {
    configureCommitter,
    currentCommit,
    git,
    runUrl,
} from "../repository/git.mjs";
import { resolveEnvironment } from "../environments/site-environments.mjs";
import { DateService } from "../../date-service.mjs";

export function fetchTags() {
    git(["fetch", "--tags", "--force", "--quiet"], { allowFailure: true });
}

export function nextTag({ target, environment, env = process.env }) {
    const config = resolveEnvironment({ environment, target, env });
    const date = DateService.format(DateService.now(), "yyyy.MM.dd");
    const prefix = `${config.tagPrefix}${date}-`;
    const existing = git(["tag", "--list", `${prefix}*`])
        .stdout.split("\n")
        .filter(Boolean);
    let highest = 0;
    for (const tag of existing) {
        const suffix = Number(tag.slice(prefix.length));
        if (Number.isInteger(suffix)) {
            highest = Math.max(highest, suffix);
        }
    }
    return `${prefix}${highest + 1}`;
}

export function ensureTagAvailable(tag) {
    if (git(["tag", "--list", tag]).stdout) {
        throw new Error(`Tag "${tag}" already exists locally.`);
    }
    const remoteTag = git(
        ["ls-remote", "--tags", "origin", `refs/tags/${tag}`],
        { allowFailure: true },
    ).stdout;
    if (remoteTag) {
        throw new Error(`Tag "${tag}" already exists on origin.`);
    }
}

export function createAndPushDeploymentTag({
    tag,
    environment,
    target,
    url,
    commit = currentCommit(),
    env = process.env,
}) {
    configureCommitter();
    const workflowRun = runUrl(env);
    const message = [
        `Deploy ${target} to ${environment} (${tag}): ${url}`,
        `Commit: ${commit}`,
        ...(workflowRun ? [`Workflow run: ${workflowRun}`] : []),
    ].join("\n");
    git(["tag", "-a", tag, "-m", message, commit]);
    git(["push", "origin", `refs/tags/${tag}`]);
    console.log(`[deploy] Created and pushed tag ${tag} for commit ${commit}`);
}
