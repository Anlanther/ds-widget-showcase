import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseCliArgs } from "../shared/cli/cli-args.mjs";
import {
    workspaceRoot,
    configureCommitter,
    currentCommit,
    git,
} from "./repository/git.mjs";
import { resolveEnvironment } from "./environments.mjs";
import { writePublishedShowcaseReleaseMetadata } from "./environments/showcase-release-metadata.mjs";
import { DateService } from "../date-service.mjs";
import {
    createAndPushDeploymentTag,
    ensureTagAvailable,
    fetchTags,
    nextTag,
} from "./repository/tags.mjs";

const PUBLISH_OPTION_DEFINITIONS = [
    {
        key: "target",
        flags: ["--target"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "source",
        flags: ["--source"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "tag",
        flags: ["--tag"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
];

function parseArguments(argv) {
    const options = parseCliArgs(argv, PUBLISH_OPTION_DEFINITIONS, {
        allowInlineValues: false,
    });
    if (!options.target || !/^[a-z0-9-]+$/.test(options.target)) {
        throw new Error("Provide a lowercase --target such as showcase.");
    }
    if (!options.source) {
        throw new Error("Provide the built artifact directory with --source.");
    }
    return options;
}

const options = parseArguments(process.argv.slice(2));
const sourceDirectory = path.resolve(workspaceRoot, options.source);
const environment = "github-pages";
const config = resolveEnvironment({
    environment,
    target: options.target,
});
const commit = currentCommit();

configureCommitter();
fetchTags();
const tag = options.tag ?? nextTag({ environment, target: options.target });
ensureTagAvailable(tag);

const worktreePath = path.join(
    workspaceRoot,
    "tmp",
    "deploy",
    "github-pages",
    options.target,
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

let createdWorktree = false;
try {
    if (hasLocalBranch || remoteBranch.status === 0) {
        git(["worktree", "add", worktreePath, "gh-pages"]);
        createdWorktree = true;
    } else {
        git(["worktree", "add", "--detach", worktreePath]);
        createdWorktree = true;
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

    const targetDirectory = path.join(worktreePath, options.target);
    await rm(targetDirectory, { recursive: true, force: true });
    await mkdir(targetDirectory, { recursive: true });
    await cp(sourceDirectory, targetDirectory, { recursive: true });
    const now = DateService.now();
    const deployedAt = DateService.toISOString(now);
    if (options.target === "showcase") {
        await writePublishedShowcaseReleaseMetadata({
            artifactDirectory: targetDirectory,
            deploymentTag: tag,
            deployedAt,
            deployedUrl: config.endpoint,
        });
    }

    await writeFile(path.join(worktreePath, ".nojekyll"), "", "utf8");
    await cp(
        path.join(workspaceRoot, "tools/deploy/github-pages/index.html"),
        path.join(worktreePath, "index.html"),
    );

    const deploymentsPath = path.join(worktreePath, "deployments.json");
    let deployments = {};
    try {
        deployments = JSON.parse(await readFile(deploymentsPath, "utf8"));
    } catch {
        deployments = {};
    }
    deployments[options.target] = {
        environment,
        tag,
        commit,
        deployedAt,
        deployedAtDisplay: DateService.toLocaleString(now, {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            second: "numeric",
        }),
        url: config.endpoint,
    };
    await writeFile(
        deploymentsPath,
        `${JSON.stringify(deployments, null, 4)}\n`,
        "utf8",
    );

    configureCommitter(worktreePath);
    git(["add", "-A"], { cwd: worktreePath });
    const changes = git(["status", "--porcelain"], { cwd: worktreePath });
    if (changes.stdout) {
        git(
            ["commit", "-m", `deploy(github-pages/${options.target}): ${tag}`],
            {
                cwd: worktreePath,
            },
        );
    } else {
        console.log(
            `[deploy] No artifact changes for ${options.target}; keeping existing commit.`,
        );
    }
    git(["push", "origin", "gh-pages"], { cwd: worktreePath });
} finally {
    if (createdWorktree) {
        git(["worktree", "remove", "--force", worktreePath], {
            allowFailure: true,
        });
        git(["worktree", "prune"], { allowFailure: true });
    }
}

createAndPushDeploymentTag({
    tag,
    environment,
    target: options.target,
    url: config.endpoint,
    commit,
});
console.log(`[deploy] Published ${options.target} to ${config.endpoint}`);
