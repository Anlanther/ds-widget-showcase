import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import { readMetadataSource } from "./widget-metadata-readers.mjs";

const literalRules = [
    {
        fields: ["name", "description", "category", "icon", "iconTone"],
        error: "name, description, category, icon, and iconTone must be string literals.",
    },
    {
        fields: ["defaultCols", "defaultRows"],
        error: "defaultCols and defaultRows must be numeric literals.",
    },
    {
        fields: [
            "tags",
            "publishes",
            "subscribes",
            "hostContractRange",
            "requiredSingletons",
            "stateSchemaVersion",
        ],
        error: "tags, publishes, subscribes, hostContractRange, requiredSingletons, and stateSchemaVersion must use literal values when present.",
    },
    {
        fields: ["frame"],
        error: "frame must be an object of boolean hideHeader and transparentBackground literals when present.",
    },
];

export function validateMetadataLiterals(metadata) {
    for (const rule of literalRules) {
        if (rule.fields.some((field) => metadata[field] === null)) {
            return rule.error;
        }
    }
    return undefined;
}

export function applyMetadataDefaults(metadata) {
    return {
        ...metadata,
        tags: metadata.tags ?? [],
        publishes: metadata.publishes ?? [],
        subscribes: metadata.subscribes ?? [],
        hostContractRange: metadata.hostContractRange ?? "^2.0.0",
        requiredSingletons: metadata.requiredSingletons ?? {},
        stateSchemaVersion: metadata.stateSchemaVersion ?? 1,
        frame: {
            hideHeader: metadata.frame?.hideHeader ?? false,
            transparentBackground:
                metadata.frame?.transparentBackground ?? false,
        },
    };
}

export function isWidgetFrameConfig(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const keys = Object.keys(value);
    return (
        keys.every(
            (key) =>
                (key === "hideHeader" || key === "transparentBackground") &&
                typeof value[key] === "boolean",
        ) &&
        typeof value.hideHeader === "boolean" &&
        typeof value.transparentBackground === "boolean"
    );
}

export function readMetadataFromConstants(constantsDirectory) {
    if (!fs.existsSync(constantsDirectory)) {
        return {
            metadata: undefined,
            metadataFile: undefined,
            error: "src/app/constants does not exist.",
        };
    }
    const files = fs
        .readdirSync(constantsDirectory)
        .filter((name) => name.endsWith(".metadata.ts"))
        .sort();
    if (files.length !== 1) {
        return {
            metadata: undefined,
            metadataFile: undefined,
            error: `expected exactly one *.metadata.ts file in src/app/constants, found ${files.length}.`,
        };
    }
    const metadataFile = toPosixPath(path.join(constantsDirectory, files[0]));
    try {
        const metadata = readMetadataSource(
            metadataFile,
            fs.readFileSync(metadataFile, "utf8"),
        );
        if (!metadata) {
            return {
                metadata: undefined,
                metadataFile,
                error: "no widget metadata object with a string type was found.",
            };
        }
        const error = validateMetadataLiterals(metadata);
        if (error) {
            return { metadata: undefined, metadataFile, error };
        }
        return {
            metadata: applyMetadataDefaults(metadata),
            metadataFile,
            error: undefined,
        };
    } catch (error) {
        return {
            metadata: undefined,
            metadataFile,
            error: error instanceof Error ? error.message : String(error),
        };
    }
}

export function checkWidgetMetadata(widgets, knownMessages) {
    const errors = [];
    for (const widget of widgets) {
        const metadata = widget.metadata;
        const dir = widget.directory;
        if (!widget.projectId) {
            errors.push(`${dir}: widget remote is missing a project:<id> tag.`);
        }
        if (!widget.domainId) {
            errors.push(`${dir}: widget remote is missing a domain:<id> tag.`);
        }
        if (!widget.tags.includes("scope:widgets")) {
            errors.push(`${dir}: widget remote must carry scope:widgets.`);
        }
        for (const field of ["type", "name", "description", "category"]) {
            if (
                typeof metadata[field] !== "string" ||
                metadata[field].trim().length === 0
            ) {
                errors.push(
                    `${dir}: widget metadata ${field} must be a non-empty string.`,
                );
            }
        }
        if (!Array.isArray(metadata.tags)) {
            errors.push(`${dir}: widget metadata tags must be an array.`);
        }
        if (
            typeof metadata.hostContractRange !== "string" ||
            metadata.hostContractRange.trim().length === 0
        ) {
            errors.push(
                `${dir}: widget metadata hostContractRange must be a non-empty semver range.`,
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
                `${dir}: widget metadata requiredSingletons must map shared runtime packages to semver ranges.`,
            );
        }
        if (
            !Number.isInteger(metadata.stateSchemaVersion) ||
            metadata.stateSchemaVersion < 1
        ) {
            errors.push(
                `${dir}: widget metadata stateSchemaVersion must be a positive integer.`,
            );
        }
        if (!isWidgetFrameConfig(metadata.frame)) {
            errors.push(
                `${dir}: widget metadata frame must declare boolean hideHeader and transparentBackground values.`,
            );
        }
        for (const message of [...metadata.publishes, ...metadata.subscribes]) {
            if (knownMessages.size > 0 && !knownMessages.has(message)) {
                errors.push(
                    `${dir}: widget metadata references unknown interop message "${message}".`,
                );
            }
        }
    }
    return errors;
}
