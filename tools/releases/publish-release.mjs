import path from "node:path";
import { parseCliArgs } from "../shared/cli/cli-args.mjs";
import { workspaceRoot } from "../deploy/repository/git.mjs";
import { loadReleaseConfigurationOrThrow } from "./records/configuration.mjs";
import {
    loadReleaseDescriptor,
    writeReleaseDescriptor,
} from "./publishing/descriptor.mjs";
import {
    publishReleaseAssets,
    resolveBuildRoot,
    resolveRegistryRoot,
} from "./publishing/release-assets.mjs";

const RELEASE_OPTION_DEFINITIONS = [
    { key: "descriptor", flags: ["--descriptor"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "project", flags: ["--project"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "version", flags: ["--version"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "releaseId", flags: ["--release-id"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "commit", flags: ["--commit"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "evidence", flags: ["--evidence"], type: "list", defaultValue: [], missingValue: "allow", repeat: "append" },
    { key: "writeDescriptor", flags: ["--write-descriptor"], type: "boolean", defaultValue: false },
    { key: "registryRoot", flags: ["--registry-root"], type: "string", defaultValue: null, missingValue: "allow" },
    { key: "buildRoot", flags: ["--build-root"], type: "string", defaultValue: null, missingValue: "allow" },
];

export function parseReleaseArguments(argv) {
    return parseCliArgs(argv, RELEASE_OPTION_DEFINITIONS, {
        allowInlineValues: false,
    });
}

function runPublishRelease(options) {
    const context = loadReleaseConfigurationOrThrow(workspaceRoot);
    const registryRootPath = resolveRegistryRoot(workspaceRoot, options.registryRoot);
    const descriptor = loadReleaseDescriptor(options, context, workspaceRoot);
    const writtenDescriptor = options.writeDescriptor
        ? writeReleaseDescriptor({ descriptor, workspaceRootPath: workspaceRoot })
        : null;
    const { errors, published } = publishReleaseAssets({
        descriptor,
        registryRootPath,
        buildRootPath: resolveBuildRoot(workspaceRoot, options.buildRoot),
    });
    return { descriptor, writtenDescriptor, errors, published };
}

function reportPublishRelease(result) {
    const { descriptor, writtenDescriptor, errors, published } = result;
    if (writtenDescriptor?.written) {
        console.log(
            `[releases] Wrote ${path.relative(workspaceRoot, writtenDescriptor.targetPath)}.`,
        );
    }
    if (errors.length > 0) {
        console.error("[releases] Publishing immutable assets failed:");
        for (const error of errors) {
            console.error(`  - ${error}`);
        }
        return 1;
    }
    for (const item of published) {
        console.log(
            `[releases] ${item.changed ? "Published" : "Reused"} ${item.widget.widgetType}@${item.widget.version} at ${path.relative(workspaceRoot, item.destination)}`,
        );
    }
    return 0;
}

function main() {
    const options = parseReleaseArguments(process.argv.slice(2));
    const result = runPublishRelease(options);
    const exitCode = reportPublishRelease(result);
    if (exitCode !== 0) {
        process.exit(exitCode);
    }
}

if (import.meta.main) {
    main();
}
