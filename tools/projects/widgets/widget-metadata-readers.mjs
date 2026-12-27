import ts from "typescript";

function findPropertyInitializer(node, sourceFile, propertyName) {
    for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
            continue;
        }
        const name = property.name.getText(sourceFile);
        if (name === propertyName) {
            return property.initializer;
        }
    }
    return undefined;
}

export function readStringProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) {
        return undefined;
    }
    if (
        ts.isStringLiteral(initializer) ||
        ts.isNoSubstitutionTemplateLiteral(initializer)
    ) {
        return initializer.text;
    }
    return null;
}

export function readStringArrayProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) {
        return undefined;
    }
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

export function readNumberProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) {
        return undefined;
    }
    if (ts.isNumericLiteral(initializer)) {
        return Number(initializer.text);
    }
    return null;
}

const WIDGET_FRAME_CONFIG_KEYS = new Set([
    "hideHeader",
    "transparentBackground",
]);

export function readBooleanRecordProperty(
    node,
    sourceFile,
    propertyName,
    allowedKeys,
) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) {
        return undefined;
    }
    if (!ts.isObjectLiteralExpression(initializer)) {
        return null;
    }
    const values = {};
    for (const entry of initializer.properties) {
        if (!ts.isPropertyAssignment(entry)) {
            return null;
        }
        const key = entry.name.getText(sourceFile);
        const normalizedKey = key.replace(/["`]/g, "");
        if (!allowedKeys.has(normalizedKey)) {
            return null;
        }
        const value = entry.initializer;
        if (value.kind === ts.SyntaxKind.TrueKeyword) {
            values[normalizedKey] = true;
        } else if (value.kind === ts.SyntaxKind.FalseKeyword) {
            values[normalizedKey] = false;
        } else {
            return null;
        }
    }
    return values;
}

export function readStringRecordProperty(node, sourceFile, propertyName) {
    const initializer = findPropertyInitializer(node, sourceFile, propertyName);
    if (initializer === undefined) {
        return undefined;
    }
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
