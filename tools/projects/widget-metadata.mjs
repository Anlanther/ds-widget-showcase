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
            metadata.category === null
        ) {
            return {
                metadata: undefined,
                metadataFile,
                error: "name, description, and category must be string literals.",
            };
        }
        if (
            metadata.tags === null ||
            metadata.publishes === null ||
            metadata.subscribes === null
        ) {
            return {
                metadata: undefined,
                metadataFile,
                error: "tags, publishes, and subscribes must be string array literals when present.",
            };
        }
        return {
            metadata: {
                ...metadata,
                tags: metadata.tags ?? [],
                publishes: metadata.publishes ?? [],
                subscribes: metadata.subscribes ?? [],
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
