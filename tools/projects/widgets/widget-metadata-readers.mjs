import ts from "typescript";

function findPropertyInitializer(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) continue;
        if (property.name.getText(sourceFile) === propertyName) {
            return property.initializer;
        }
    }
    return undefined;
}

function isStringLike(node) {
    return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}

function readStringProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) return undefined;
    return isStringLike(initializer) ? initializer.text : null;
}

function readStringArrayProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) return undefined;
    if (!ts.isArrayLiteralExpression(initializer)) return null;
    const values = [];
    for (const element of initializer.elements) {
        if (!isStringLike(element)) return null;
        values.push(element.text);
    }
    return values;
}

function readNumberProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) return undefined;
    return ts.isNumericLiteral(initializer) ? Number(initializer.text) : null;
}

function readBooleanRecordProperty(
    node,
    sourceFile,
    propertyName,
    allowedKeys,
) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) return undefined;
    if (!ts.isObjectLiteralExpression(initializer)) return null;
    const values = {};
    for (const entry of initializer.properties) {
        if (!ts.isPropertyAssignment(entry)) return null;
        const key = entry.name.getText(sourceFile).replace(/["`]/g, "");
        if (!allowedKeys.has(key)) return null;
        if (entry.initializer.kind === ts.SyntaxKind.TrueKeyword) {
            values[key] = true;
        } else if (entry.initializer.kind === ts.SyntaxKind.FalseKeyword) {
            values[key] = false;
        } else {
            return null;
        }
    }
    return values;
}

function readStringRecordProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) return undefined;
    if (!ts.isObjectLiteralExpression(initializer)) return null;
    const values = {};
    for (const entry of initializer.properties) {
        if (
            !ts.isPropertyAssignment(entry) ||
            !isStringLike(entry.initializer)
        ) {
            return null;
        }
        const key = isStringLike(entry.name)
            ? entry.name.text
            : entry.name.getText(sourceFile);
        values[key] = entry.initializer.text;
    }
    return values;
}

const WIDGET_FRAME_CONFIG_KEYS = new Set([
    "hideHeader",
    "transparentBackground",
]);

export function readMetadataSource(filePath, text) {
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
                    frame: readBooleanRecordProperty(
                        node,
                        sourceFile,
                        "frame",
                        WIDGET_FRAME_CONFIG_KEYS,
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
