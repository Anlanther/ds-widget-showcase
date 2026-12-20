import { access } from "node:fs/promises";
import path from "node:path";
import { workspaceRoot, currentCommit } from "./git.mjs";
import { resolveEnvironment } from "./environments.mjs";
import {
    createAndPushDeploymentTag,
    ensureTagAvailable,
    fetchTags,
    nextTag,
} from "./tags.mjs";

function parseArguments(argv) {
    const options = { target: null, source: null, tag: null };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        const next = argv[index + 1];
        if (argument === "--target") {
            options.target = next;
            index += 1;
        } else if (argument === "--source") {
            options.source = next;
            index += 1;
        } else if (argument === "--tag") {
            options.tag = next;
            index += 1;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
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
async function publishProductionArtifact({ target, sourceDirectory, endpoint }) {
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
console.log(`[deploy] Production ${options.target} endpoint: ${config.endpoint}`);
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
