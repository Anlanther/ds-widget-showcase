import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const DEFAULT_REGISTRY_DIRECTORY = "dist/widgets-registry";

function sortedFiles(directory, baseDirectory = directory) {
    const files = [];
    for (const entry of fs
        .readdirSync(directory, { withFileTypes: true })
        .sort((first, second) => first.name.localeCompare(second.name))) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            files.push(...sortedFiles(entryPath, baseDirectory));
        } else if (entry.isFile()) {
            files.push({
                path: entryPath,
                relativePath: path
                    .relative(baseDirectory, entryPath)
                    .split(path.sep)
                    .join("/"),
            });
        }
    }
    return files;
}

export function computeDirectoryDigest(directory) {
    if (!fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) {
        throw new Error(`Directory "${directory}" does not exist.`);
    }
    const hash = createHash("sha256");
    for (const file of sortedFiles(directory)) {
        const content = fs.readFileSync(file.path);
        hash.update(file.relativePath, "utf8");
        hash.update("\0");
        hash.update(String(content.length), "utf8");
        hash.update("\0");
        hash.update(content);
        hash.update("\0");
    }
    return `sha256:${hash.digest("hex")}`;
}

export function resolveRegistryRoot(workspaceRoot, configuredRoot) {
    const raw =
        configuredRoot ??
        process.env["WIDGET_REGISTRY_ROOT"] ??
        DEFAULT_REGISTRY_DIRECTORY;
    return path.isAbsolute(raw) ? raw : path.resolve(workspaceRoot, raw);
}

export function resolveBuildRoot(workspaceRoot, configuredRoot) {
    const raw = configuredRoot ?? path.join("dist", "apps", "widgets");
    return path.isAbsolute(raw) ? raw : path.resolve(workspaceRoot, raw);
}

export function publishedWidgetDirectory(
    registryRootPath,
    projectId,
    widgetType,
    version,
) {
    return path.join(
        registryRootPath,
        "widgets",
        projectId,
        widgetType,
        version,
    );
}

export function builtWidgetDirectory(buildRootPath, widgetType) {
    return path.join(buildRootPath, widgetType, "browser");
}

export function verifyPublishedAssets({ descriptor, registryRootPath }) {
    const errors = [];
    for (const widget of descriptor?.widgets ?? []) {
        const directory = publishedWidgetDirectory(
            registryRootPath,
            widget.projectId,
            widget.widgetType,
            widget.version,
        );
        if (!fs.existsSync(directory)) {
            errors.push(
                `Published assets for ${widget.widgetType}@${widget.version} are missing at ${directory}.`,
            );
            continue;
        }
        const digest = computeDirectoryDigest(directory);
        if (digest !== widget.digest) {
            errors.push(
                `Published assets for ${widget.widgetType}@${widget.version} have digest ${digest}, expected ${widget.digest}.`,
            );
        }
    }
    return errors;
}

export function publishReleaseAssets({
    descriptor,
    registryRootPath,
    buildRootPath,
}) {
    const errors = [];
    const published = [];
    for (const widget of descriptor?.widgets ?? []) {
        const sourceDirectory = builtWidgetDirectory(
            buildRootPath,
            widget.widgetType,
        );
        if (!fs.existsSync(sourceDirectory)) {
            errors.push(
                `Built widget assets for "${widget.widgetType}" are missing at ${sourceDirectory}. Build the widget project before publishing.`,
            );
            continue;
        }
        const sourceDigest = computeDirectoryDigest(sourceDirectory);
        if (sourceDigest !== widget.digest) {
            errors.push(
                `Built widget assets for "${widget.widgetType}"@${widget.version} have digest ${sourceDigest}, but the release descriptor records ${widget.digest}. Rebuild or create a new release descriptor.`,
            );
            continue;
        }
        const destination = publishedWidgetDirectory(
            registryRootPath,
            widget.projectId,
            widget.widgetType,
            widget.version,
        );
        if (fs.existsSync(destination)) {
            const existingDigest = computeDirectoryDigest(destination);
            if (existingDigest !== widget.digest) {
                errors.push(
                    `Immutable release asset path already contains different content: ${destination}.`,
                );
                continue;
            }
            published.push({ widget, destination, changed: false });
            continue;
        }
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.cpSync(sourceDirectory, destination, { recursive: true });
        const copiedDigest = computeDirectoryDigest(destination);
        if (copiedDigest !== widget.digest) {
            errors.push(
                `Copied widget assets for "${widget.widgetType}"@${widget.version} have digest ${copiedDigest}, expected ${widget.digest}.`,
            );
            continue;
        }
        published.push({ widget, destination, changed: true });
    }
    return { errors, published };
}
