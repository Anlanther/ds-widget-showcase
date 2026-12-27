import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);

export function git(args, options = {}) {
    const result = spawnSync("git", args, {
        cwd: options.cwd ?? workspaceRoot,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        env: options.env ?? process.env,
    });
    if (result.status !== 0 && !options.allowFailure) {
        throw new Error(
            `git ${args.join(" ")} failed: ${result.stderr.trim() || result.stdout.trim()}`,
        );
    }
    return {
        status: result.status,
        stdout: result.stdout.trim(),
        stderr: result.stderr.trim(),
    };
}

export function currentCommit(env = process.env) {
    return env["GITHUB_SHA"] ?? git(["rev-parse", "HEAD"]).stdout;
}

export function repositoryInfo(env = process.env) {
    const repository = env["GITHUB_REPOSITORY"];
    if (repository && repository.includes("/")) {
        const [owner, name] = repository.split("/");
        return { owner, name };
    }
    const remoteUrl = git(["remote", "get-url", "origin"]).stdout;
    const match = remoteUrl.match(
        /github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?$/,
    );
    if (!match) {
        throw new Error(
            "Could not determine the GitHub repository from origin or GITHUB_REPOSITORY.",
        );
    }
    return { owner: match[1], name: match[2] };
}

export function runUrl(env = process.env) {
    const server = env["GITHUB_SERVER_URL"];
    const repository = env["GITHUB_REPOSITORY"];
    const id = env["GITHUB_RUN_ID"];
    return server && repository && id
        ? `${server}/${repository}/actions/runs/${id}`
        : undefined;
}

export function configureCommitter(cwd = workspaceRoot) {
    git(["config", "user.name", "github-actions[bot]"], { cwd });
    git(
        [
            "config",
            "user.email",
            "41898282+github-actions[bot]@users.noreply.github.com",
        ],
        { cwd },
    );
}
