import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);

export function readInteropMessageWireValues(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const filePath = path.join(
        workspaceRoot,
        "libs/interop/src/lib/messages/message-type.ts",
    );
    if (!fs.existsSync(filePath)) {
        return [];
    }
    const sourceFile = ts.createSourceFile(
        filePath,
        fs.readFileSync(filePath, "utf8"),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TS,
    );
    const values = [];
    const visit = (node) => {
        if (
            ts.isEnumDeclaration(node) &&
            node.name.text === "InteropMessageType"
        ) {
            for (const member of node.members) {
                if (
                    member.initializer &&
                    ts.isStringLiteral(member.initializer)
                ) {
                    values.push(member.initializer.text);
                }
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return values;
}
