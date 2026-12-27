import fs from "node:fs";
import path from "node:path";
import { loadReleaseDescriptor } from "./publish-descriptor.mjs";
import { loadReleaseConfigurationOrThrow } from "../records/release-fixtures.mjs";
import {
    publishReleaseAssets,
    resolveBuildRoot,
    resolveRegistryRoot,
    verifyPublishedAssets,
} from "./registry-assets.mjs";

export function writeReleaseDescriptor({ descriptor, workspaceRootPath }) {
    const targetPath = path.join(
        workspaceRootPath,
        "configuration",
        "releases",
        descriptor.projectId,
        `${descriptor.releaseId}.json`,
    );
    const content = `${JSON.stringify(descriptor, null, 4)}\n`;
    if (fs.existsSync(targetPath)) {
        const existing = fs.readFileSync(targetPath, "utf8");
        if (existing !== content) {
            throw new Error(
                `Release descriptor ${path.relative(workspaceRootPath, targetPath)} already exists with different content and is immutable.`,
            );
        }
        return { written: false, targetPath };
    }
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, content, "utf8");
    return { written: true, targetPath };
}

export function runPublishRelease({ options, workspaceRootPath }) {
    const context = loadReleaseConfigurationOrThrow(workspaceRootPath);
    const registryRootPath = resolveRegistryRoot(
        workspaceRootPath,
        options.registryRoot,
    );
    const descriptor = loadReleaseDescriptor(
        options,
        context,
        workspaceRootPath,
    );
    const writtenDescriptor = options.writeDescriptor
        ? writeReleaseDescriptor({ descriptor, workspaceRootPath })
        : null;
    if (options.verifyOnly) {
        return {
            descriptor,
            writtenDescriptor,
            verifyOnly: true,
            errors: verifyPublishedAssets({ descriptor, registryRootPath }),
            published: [],
        };
    }
    const { errors, published } = publishReleaseAssets({
        descriptor,
        registryRootPath,
        buildRootPath: resolveBuildRoot(workspaceRootPath, options.buildRoot),
    });
    return {
        descriptor,
        writtenDescriptor,
        verifyOnly: false,
        errors,
        published,
    };
}
