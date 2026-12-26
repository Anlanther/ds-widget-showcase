import fs from "node:fs";
import path from "node:path";
import { currentCommit, workspaceRoot } from "../deploy/git.mjs";
import { loadReleaseConfigurationOrThrow } from "./release-fixtures.mjs";
import { validateReleaseDescriptor } from "./release-validation.mjs";
import { listIntegrationSuitePaths } from "../projects/project-registry.mjs";
import {
    computeDirectoryDigest,
    builtWidgetDirectory,
    publishReleaseAssets,
    resolveBuildRoot,
    resolveRegistryRoot,
    verifyPublishedAssets,
} from "./registry-assets.mjs";

function parseArguments(argv) {
    const options = {
        descriptor: null,
        project: null,
        version: null,
        releaseId: null,
        commit: null,
        evidence: [],
        writeDescriptor: false,
        verifyOnly: false,
        registryRoot: null,
        buildRoot: null,
    };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        const next = argv[index + 1];
        if (argument === "--descriptor") {
            options.descriptor = next;
            index += 1;
        } else if (argument === "--project") {
            options.project = next;
            index += 1;
        } else if (argument === "--version") {
            options.version = next;
            index += 1;
        } else if (argument === "--release-id") {
            options.releaseId = next;
            index += 1;
        } else if (argument === "--commit") {
            options.commit = next;
            index += 1;
        } else if (argument === "--evidence") {
            options.evidence.push(next);
            index += 1;
        } else if (argument === "--write-descriptor") {
            options.writeDescriptor = true;
        } else if (argument === "--verify-only") {
            options.verifyOnly = true;
        } else if (argument === "--registry-root") {
            options.registryRoot = next;
            index += 1;
        } else if (argument === "--build-root") {
            options.buildRoot = next;
            index += 1;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
    return options;
}

function parseEvidence(values, registryRecord) {
    const parsed = values.map((value) => {
        const separator = value.indexOf("|");
        if (separator < 0) {
            throw new Error(
                `Evidence "${value}" must use the format <suite>|<command>.`,
            );
        }
        return {
            suite: value.slice(0, separator).trim(),
            command: value.slice(separator + 1).trim(),
            status: "passed",
        };
    });
    if (parsed.length === 0 && registryRecord) {
        throw new Error(
            `Provide at least one --evidence "<suite>|<command>" entry; registered integration suites: ${listIntegrationSuitePaths(registryRecord).join(", ") || "(none)"}.`,
        );
    }
    return parsed;
}

function descriptorFromBuild({
    projectId,
    version,
    releaseId,
    commit,
    evidence,
    context,
    workspaceRootPath,
    buildRootPath,
}) {
    const record = context.registry.get(projectId);
    if (!record) {
        throw new Error(`Unknown project "${projectId}".`);
    }
    const projectWidgets = context.inventory.widgets.filter(
        (widget) => widget.projectId === projectId,
    );
    if (projectWidgets.length === 0) {
        throw new Error(`Project "${projectId}" has no widget remotes.`);
    }
    const origin = context.hostProfile.approvedRemoteOrigins[0];
    const widgets = projectWidgets.map((widget) => {
        const metadata = widget.metadata;
        const sourceDirectory = builtWidgetDirectory(
            buildRootPath,
            metadata.type,
        );
        const digest = computeDirectoryDigest(sourceDirectory);
        return {
            widgetType: metadata.type,
            container: widget.container,
            projectId,
            version,
            remoteEntry: `${origin}/releases/widgets/${projectId}/${metadata.type}/${version}/remoteEntry.js`,
            digest,
            name: metadata.name,
            description: metadata.description,
            category: metadata.category,
            tags: [...metadata.tags],
            icon: metadata.icon,
            iconTone: metadata.iconTone,
            defaultCols: metadata.defaultCols,
            defaultRows: metadata.defaultRows,
            publishes: [...metadata.publishes],
            subscribes: [...metadata.subscribes],
            hostContractRange: metadata.hostContractRange,
            requiredSingletons: { ...metadata.requiredSingletons },
            stateSchemaVersion: metadata.stateSchemaVersion,
        };
    });
    const descriptor = {
        schemaVersion: 1,
        projectId,
        releaseId,
        buildCommit: commit,
        testEvidence: parseEvidence(evidence, record),
        widgets,
    };
    const errors = validateReleaseDescriptor(descriptor, {
        fileName: `${releaseId}.json`,
        registry: context.registry,
        inventory: context.inventory,
        hostProfile: context.hostProfile,
        workspaceRoot: workspaceRootPath,
    });
    if (errors.length > 0) {
        throw new Error(
            `Generated release descriptor is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return descriptor;
}

function loadDescriptor(options, context, workspaceRootPath) {
    if (options.descriptor) {
        const descriptorPath = path.resolve(
            workspaceRootPath,
            options.descriptor,
        );
        const descriptor = JSON.parse(fs.readFileSync(descriptorPath, "utf8"));
        const errors = validateReleaseDescriptor(descriptor, {
            fileName: `${descriptor.releaseId}.json`,
            registry: context.registry,
            inventory: context.inventory,
            hostProfile: context.hostProfile,
            workspaceRoot: workspaceRootPath,
        });
        if (errors.length > 0) {
            throw new Error(
                `Release descriptor ${options.descriptor} is invalid:\n- ${errors.join("\n- ")}`,
            );
        }
        return descriptor;
    }
    if (!options.project || !options.version) {
        throw new Error(
            "Provide --descriptor <path> or both --project <id> and --version <semver>.",
        );
    }
    const releaseId =
        options.releaseId ?? `${options.project}-${options.version}`;
    return descriptorFromBuild({
        projectId: options.project,
        version: options.version,
        releaseId,
        commit: options.commit ?? currentCommit(),
        evidence: options.evidence,
        context,
        workspaceRootPath,
        buildRootPath: resolveBuildRoot(workspaceRootPath, options.buildRoot),
    });
}

const options = parseArguments(process.argv.slice(2));
const workspaceRootPath = workspaceRoot;
const context = loadReleaseConfigurationOrThrow(workspaceRootPath);
const registryRootPath = resolveRegistryRoot(
    workspaceRootPath,
    options.registryRoot,
);
const descriptor = loadDescriptor(options, context, workspaceRootPath);

if (options.writeDescriptor) {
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
    } else {
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, content, "utf8");
        console.log(
            `[releases] Wrote ${path.relative(workspaceRootPath, targetPath)}.`,
        );
    }
}

if (options.verifyOnly) {
    const errors = verifyPublishedAssets({ descriptor, registryRootPath });
    if (errors.length > 0) {
        console.error("[releases] Published asset verification failed:");
        for (const error of errors) {
            console.error(`  - ${error}`);
        }
        process.exit(1);
    }
    console.log(
        `[releases] Verified immutable assets for ${descriptor.projectId} release ${descriptor.releaseId}.`,
    );
} else {
    const { errors, published } = publishReleaseAssets({
        descriptor,
        registryRootPath,
        buildRootPath: resolveBuildRoot(workspaceRootPath, options.buildRoot),
    });
    if (errors.length > 0) {
        console.error("[releases] Publishing immutable assets failed:");
        for (const error of errors) {
            console.error(`  - ${error}`);
        }
        process.exit(1);
    }
    for (const item of published) {
        console.log(
            `[releases] ${item.changed ? "Published" : "Reused"} ${item.widget.widgetType}@${item.widget.version} at ${path.relative(workspaceRootPath, item.destination)}`,
        );
    }
}
