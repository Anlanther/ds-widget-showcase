import { resolveEnvironment } from "../environments/site-environments.mjs";
import {
    configureCommitter,
    currentCommit,
    git,
    workspaceRoot,
} from "../repository/git.mjs";
import {
    createAndPushDeploymentTag,
    ensureTagAvailable,
    fetchTags,
    nextTag,
} from "./deployment-tags.mjs";
import { populateGhPagesSite } from "./gh-pages-site.mjs";
import { prepareGhPagesWorktree } from "./gh-pages-worktree.mjs";

export async function publishGithubPages({
    target,
    sourceDirectory,
    tag: requestedTag,
    env = process.env,
}) {
    const environment = "github-pages";
    const config = resolveEnvironment({ environment, target, env });
    const commit = currentCommit(env);

    configureCommitter();
    fetchTags();
    const tag = requestedTag ?? nextTag({ environment, target, env });
    ensureTagAvailable(tag);

    let worktree;
    try {
        worktree = await prepareGhPagesWorktree({ workspaceRoot, target });
        await populateGhPagesSite({
            worktreePath: worktree.worktreePath,
            sourceDirectory,
            target,
            tag,
            config,
            commit,
        });
        configureCommitter(worktree.worktreePath);
        git(["add", "-A"], { cwd: worktree.worktreePath });
        const changes = git(["status", "--porcelain"], {
            cwd: worktree.worktreePath,
        });
        if (changes.stdout) {
            git(
                [
                    "commit",
                    "-m",
                    `deploy(github-pages/${target}): ${tag}`,
                ],
                { cwd: worktree.worktreePath },
            );
        } else {
            console.log(
                `[deploy] No artifact changes for ${target}; keeping existing commit.`,
            );
        }
        git(["push", "origin", "gh-pages"], { cwd: worktree.worktreePath });
    } finally {
        worktree?.cleanup();
    }

    createAndPushDeploymentTag({
        tag,
        environment,
        target,
        url: config.endpoint,
        commit,
        env,
    });
    console.log(`[deploy] Published ${target} to ${config.endpoint}`);
    return { tag, endpoint: config.endpoint };
}
