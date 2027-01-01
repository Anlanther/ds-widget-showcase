import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { git } from "../repository/git.mjs";

export async function prepareGhPagesWorktree({ workspaceRoot, target }) {
    const worktreePath = path.join(
        workspaceRoot,
        "tmp",
        "deploy",
        "github-pages",
        target,
    );
    await rm(worktreePath, { recursive: true, force: true });
    await mkdir(path.dirname(worktreePath), { recursive: true });

    const remoteBranch = git(
        ["ls-remote", "--exit-code", "--heads", "origin", "gh-pages"],
        { allowFailure: true },
    );
    if (remoteBranch.status !== 0 && remoteBranch.status !== 2) {
        throw new Error(
            `Could not inspect the remote gh-pages branch: ${remoteBranch.stderr}`,
        );
    }
    const hasLocalBranch =
        git(["rev-parse", "--verify", "--quiet", "refs/heads/gh-pages"], {
            allowFailure: true,
        }).status === 0;

    if (remoteBranch.status === 0) {
        git(["fetch", "origin", "gh-pages:refs/heads/gh-pages", "--force"]);
    }
    if (hasLocalBranch || remoteBranch.status === 0) {
        git(["worktree", "add", worktreePath, "gh-pages"]);
    } else {
        git(["worktree", "add", "--detach", worktreePath]);
        git(["checkout", "--orphan", "gh-pages"], { cwd: worktreePath });
        git(["rm", "-r", "--cached", "."], {
            cwd: worktreePath,
            allowFailure: true,
        });
        const entries = await readdir(worktreePath);
        for (const entry of entries) {
            if (entry !== ".git") {
                await rm(path.join(worktreePath, entry), {
                    recursive: true,
                    force: true,
                });
            }
        }
    }

    return {
        worktreePath,
        cleanup() {
            git(["worktree", "remove", "--force", worktreePath], {
                allowFailure: true,
            });
            git(["worktree", "prune"], { allowFailure: true });
        },
    };
}
