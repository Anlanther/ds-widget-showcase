import fs from "node:fs";
import path from "node:path";
import { isWidgetFrameConfig } from "./widget-metadata-rules.mjs";

export function checkWidgetMetadata(widgets, knownMessages) {
    const errors = [];
    for (const widget of widgets) {
        const metadata = widget.metadata;
        if (!widget.projectId) {
            errors.push(
                `${widget.directory}: widget remote is missing a project:<id> tag.`,
            );
        }
        if (!widget.domainId) {
            errors.push(
                `${widget.directory}: widget remote is missing a domain:<id> tag.`,
            );
        }
        if (!widget.tags.includes("scope:widgets")) {
            errors.push(
                `${widget.directory}: widget remote must carry scope:widgets.`,
            );
        }
        for (const field of ["type", "name", "description", "category"]) {
            if (
                typeof metadata[field] !== "string" ||
                metadata[field].trim().length === 0
            ) {
                errors.push(
                    `${widget.directory}: widget metadata ${field} must be a non-empty string.`,
                );
            }
        }
        if (!Array.isArray(metadata.tags)) {
            errors.push(
                `${widget.directory}: widget metadata tags must be an array.`,
            );
        }
        if (
            typeof metadata.hostContractRange !== "string" ||
            metadata.hostContractRange.trim().length === 0
        ) {
            errors.push(
                `${widget.directory}: widget metadata hostContractRange must be a non-empty semver range.`,
            );
        }
        if (
            typeof metadata.requiredSingletons !== "object" ||
            metadata.requiredSingletons === null ||
            Object.keys(metadata.requiredSingletons).length === 0 ||
            !Object.values(metadata.requiredSingletons).every(
                (range) => typeof range === "string" && range.trim().length > 0,
            )
        ) {
            errors.push(
                `${widget.directory}: widget metadata requiredSingletons must map shared runtime packages to semver ranges.`,
            );
        }
        if (
            !Number.isInteger(metadata.stateSchemaVersion) ||
            metadata.stateSchemaVersion < 1
        ) {
            errors.push(
                `${widget.directory}: widget metadata stateSchemaVersion must be a positive integer.`,
            );
        }
        if (!isWidgetFrameConfig(metadata.frame)) {
            errors.push(
                `${widget.directory}: widget metadata frame must declare boolean hideHeader and transparentBackground values.`,
            );
        }
        for (const message of [...metadata.publishes, ...metadata.subscribes]) {
            if (knownMessages.size > 0 && !knownMessages.has(message)) {
                errors.push(
                    `${widget.directory}: widget metadata references unknown interop message "${message}".`,
                );
            }
        }
    }
    return errors;
}

export function checkSharedPackageCoverage(workspaceRoot, registry) {
    const errors = [];
    const widgetKitRoot = path.join(workspaceRoot, "libs", "widget-kit");
    const registeredSharedPackagePaths = new Set(
        Array.from(registry.values()).flatMap((record) =>
            (record.sharedPackages ?? []).map(
                (sharedPackage) => sharedPackage.path,
            ),
        ),
    );
    if (!fs.existsSync(widgetKitRoot)) {
        return errors;
    }
    for (const entry of fs
        .readdirSync(widgetKitRoot, { withFileTypes: true })
        .filter((candidate) => candidate.isDirectory())
        .sort((first, second) => first.name.localeCompare(second.name))) {
        const relativePath = `libs/widget-kit/${entry.name}`;
        if (
            fs.existsSync(
                path.join(widgetKitRoot, entry.name, "project.json"),
            ) &&
            !registeredSharedPackagePaths.has(relativePath)
        ) {
            errors.push(
                `${relativePath}: widget-kit package must be recorded in a project record sharedPackages entry.`,
            );
        }
    }
    return errors;
}
