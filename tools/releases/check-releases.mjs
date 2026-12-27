import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadReleaseConfiguration } from "./records/release-fixtures.mjs";
import {
    resolveRegistryRoot,
    verifyPublishedAssets,
} from "./publishing/registry-assets.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
const verifyAssetsFlag = "--verify-assets";
const verifyAssets = process.argv.includes(verifyAssetsFlag);

const configuration = loadReleaseConfiguration(workspaceRoot);
const errors = [...configuration.errors];

if (verifyAssets) {
    const registryRootPath = resolveRegistryRoot(workspaceRoot);
    for (const descriptor of configuration.releases) {
        for (const error of verifyPublishedAssets({
            descriptor,
            registryRootPath,
        })) {
            errors.push(
                `configuration/releases/${descriptor.projectId}/${descriptor.releaseId}.json: ${error}`,
            );
        }
    }
}

if (errors.length > 0) {
    console.error("[releases] Release configuration check failed:");
    for (const error of errors) {
        console.error(`  - ${error}`);
    }
    process.exit(1);
}

const environments = Object.keys(configuration.pointersByEnvironment).sort();
console.log(
    `[releases] Release descriptors and pointers are consistent: ${configuration.releases.length} release${configuration.releases.length === 1 ? "" : "s"}, ${environments.length} environment${environments.length === 1 ? "" : "s"} (${environments.join(", ")}).`,
);
