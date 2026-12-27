import { access } from "node:fs/promises";
import path from "node:path";
import { parseCliArgs } from "../shared/cli/cli-args.mjs";
import { workspaceRoot, currentCommit } from "./repository/git.mjs";
import { resolveEnvironment } from "./environments.mjs";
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

/**
 * Placeholder for the production hosting adapter.
 * Replace this function with the real upload/sync implementation once the
 * production hosting mechanism is chosen.
 */
async function publishProductionArtifact({
    target,
    sourceDirectory,
    endpoint,
}) {
    throw new Error(
        `Production publishing for "${target}" is not configured yet. ` +
            `Artifact: ${sourceDirectory}. Endpoint: ${endpoint}. ` +
            "Implement the hosting adapter in tools/deploy/publish-production.mjs.",
    );
}

const options = parseArguments(process.argv.slice(2));
const sourceDirectory = path.resolve(workspaceRoot, options.source);
const environment = "production";
const config = resolveEnvironment({
    environment,
    target: options.target,
});
const commit = currentCommit();

await access(sourceDirectory);
fetchTags();
const tag = options.tag ?? nextTag({ environment, target: options.target });
ensureTagAvailable(tag);

console.log(
    `[deploy] Production ${options.target} artifact ready: ${sourceDirectory}`,
);
console.log(
    `[deploy] Production ${options.target} endpoint: ${config.endpoint}`,
);
console.log(`[deploy] Planned deployment tag: ${tag}`);

await publishProductionArtifact({
    target: options.target,
    sourceDirectory,
    endpoint: config.endpoint,
    basePath: config.basePath,
    tag,
});

createAndPushDeploymentTag({
    tag,
    environment,
    target: options.target,
    url: config.endpoint,
    commit,
});
