import fs from "node:fs";
import path from "node:path";
import { currentCommit } from "../../deploy/repository/git.mjs";
import { listIntegrationSuitePaths } from "../../projects/project-registry.mjs";
import {
    builtWidgetDirectory,
    computeDirectoryDigest,
    resolveBuildRoot,
} from "./release-assets.mjs";
import { validateReleaseDescriptor } from "../release-validation.mjs";

export function parseReleaseEvidence(values, registryRecord) {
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

export function descriptorFromBuild({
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
            frame: {
                hideHeader: metadata.frame.hideHeader,
                transparentBackground: metadata.frame.transparentBackground,
            },
        };
    });
    const descriptor = {
        schemaVersion: 1,
        projectId,
        releaseId,
        buildCommit: commit,
        testEvidence: parseReleaseEvidence(evidence, record),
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

export function loadReleaseDescriptor(options, context, workspaceRootPath) {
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
