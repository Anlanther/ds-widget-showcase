import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { toPosixPath } from "./widget-inventory-scan.mjs";

function readStringProperty(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name !== propertyName) {
            continue;
        }
        const initializer = property.initializer;
        if (
            ts.isStringLiteral(initializer) ||
            ts.isNoSubstitutionTemplateLiteral(initializer)
        ) {
            return initializer.text;
        }
        return null;
    }
    return undefined;
}

function readStringArrayProperty(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name !== propertyName) {
            continue;
        }
        const initializer = property.initializer;
        if (!ts.isArrayLiteralExpression(initializer)) {
            return null;
        }
        const values = [];
        for (const element of initializer.elements) {
            if (
                ts.isStringLiteral(element) ||
                ts.isNoSubstitutionTemplateLiteral(element)
            ) {
                values.push(element.text);
            } else {
                return null;
            }
        }
        return values;
    }
    return undefined;
}

function readNumberProperty(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name !== propertyName) {
            continue;
        }
        const initializer = property.initializer;
        if (ts.isNumericLiteral(initializer)) {
            return Number(initializer.text);
        }
        return null;
    }
    return undefined;
}

function readStringRecordProperty(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name !== propertyName) {
            continue;
        }
        const initializer = property.initializer;
        if (!ts.isObjectLiteralExpression(initializer)) {
            return null;
        }
        const values = {};
        for (const entry of initializer.properties) {
            if (!ts.isPropertyAssignment(entry)) {
                return null;
            }
            const key =
                ts.isStringLiteral(entry.name) ||
                ts.isNoSubstitutionTemplateLiteral(entry.name)
                    ? entry.name.text
                    : entry.name.getText(sourceFile);
            const value = entry.initializer;
            if (
                !ts.isStringLiteral(value) &&
                !ts.isNoSubstitutionTemplateLiteral(value)
            ) {
                return null;
            }
            values[key] = value.text;
        }
        return values;
    }
    return undefined;
}

function readMetadataFile(filePath) {
    const text = fs.readFileSync(filePath, "utf8");
    const sourceFile = ts.createSourceFile(
        filePath,
        text,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TS,
    );
    let metadata;
    const visit = (node) => {
        if (metadata === undefined && ts.isObjectLiteralExpression(node)) {
            const type = readStringProperty(node, sourceFile, "type");
            if (typeof type === "string" && type.trim().length > 0) {
                metadata = {
                    type,
                    name: readStringProperty(node, sourceFile, "name"),
                    description: readStringProperty(
                        node,
                        sourceFile,
                        "description",
                    ),
                    category: readStringProperty(node, sourceFile, "category"),
                    tags: readStringArrayProperty(node, sourceFile, "tags"),
                    icon: readStringProperty(node, sourceFile, "icon"),
                    iconTone: readStringProperty(node, sourceFile, "iconTone"),
                    defaultCols: readNumberProperty(
                        node,
                        sourceFile,
                        "defaultCols",
                    ),
                    defaultRows: readNumberProperty(
                        node,
                        sourceFile,
                        "defaultRows",
                    ),
                    publishes: readStringArrayProperty(
                        node,
                        sourceFile,
                        "publishes",
                    ),
                    subscribes: readStringArrayProperty(
                        node,
                        sourceFile,
                        "subscribes",
                    ),
                    hostContractRange: readStringProperty(
                        node,
                        sourceFile,
                        "hostContractRange",
                    ),
                    requiredSingletons: readStringRecordProperty(
                        node,
                        sourceFile,
                        "requiredSingletons",
                    ),
                    stateSchemaVersion: readNumberProperty(
                        node,
                        sourceFile,
                        "stateSchemaVersion",
                    ),
                };
                return;
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return metadata;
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
        const metadata = readMetadataFile(metadataFile);
        if (!metadata) {
            return {
                metadata: undefined,
                metadataFile,
                error: "no widget metadata object with a string type was found.",
            };
        }
        if (
            metadata.name === null ||
            metadata.description === null ||
            metadata.category === null ||
            metadata.icon === null ||
            metadata.iconTone === null
        ) {
            return {
                metadata: undefined,
                metadataFile,
                error: "name, description, category, icon, and iconTone must be string literals.",
            };
        }
        if (metadata.defaultCols === null || metadata.defaultRows === null) {
            return {
                metadata: undefined,
                metadataFile,
                error: "defaultCols and defaultRows must be numeric literals.",
            };
        }
        if (
            metadata.tags === null ||
            metadata.publishes === null ||
            metadata.subscribes === null ||
            metadata.hostContractRange === null ||
            metadata.requiredSingletons === null ||
            metadata.stateSchemaVersion === null
        ) {
            return {
                metadata: undefined,
                metadataFile,
                error: "tags, publishes, subscribes, hostContractRange, requiredSingletons, and stateSchemaVersion must use literal values when present.",
            };
        }
        return {
            metadata: {
                ...metadata,
                tags: metadata.tags ?? [],
                publishes: metadata.publishes ?? [],
                subscribes: metadata.subscribes ?? [],
                hostContractRange: metadata.hostContractRange ?? "^1.0.0",
                requiredSingletons: metadata.requiredSingletons ?? {},
                stateSchemaVersion: metadata.stateSchemaVersion ?? 1,
            },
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
