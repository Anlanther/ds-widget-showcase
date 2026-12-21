import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const packageRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);

function readSource(relativePath) {
    const filePath = path.join(packageRoot, relativePath);
    return ts.createSourceFile(
        relativePath,
        fs.readFileSync(filePath, "utf8"),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TS,
    );
}

function readText(relativePath) {
    return fs.readFileSync(path.join(packageRoot, relativePath), "utf8");
}

function enumMembers(relativePath, enumName) {
    const sourceFile = readSource(relativePath);
    const members = [];
    const visit = (node) => {
        if (ts.isEnumDeclaration(node) && node.name.text === enumName) {
            for (const member of node.members) {
                const name = member.name.getText(sourceFile);
                const value =
                    member.initializer &&
                    ts.isStringLiteral(member.initializer)
                        ? member.initializer.text
                        : name;
                members.push({ name, value });
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return members;
}

function payloadInterfaces(relativePath) {
    const sourceFile = readSource(relativePath);
    const names = [];
    const visit = (node) => {
        if (ts.isInterfaceDeclaration(node)) {
            const name = node.name.text;
            if (name.endsWith("Payload") && !name.endsWith("PayloadMap")) {
                names.push(name);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    return names;
}

const checks = [
    {
        label: "message types",
        doc: readText("docs/message-catalog.md"),
        required: enumMembers(
            "src/lib/messages/message-type.ts",
            "InteropMessageType",
        ).flatMap((member) => [
            `InteropMessageType.${member.name}`,
            member.value,
        ]),
    },
    {
        label: "message payload shapes",
        doc: readText("docs/message-catalog.md"),
        required: payloadInterfaces("src/lib/messages/message-payloads.ts"),
    },
    {
        label: "host command types",
        doc: readText("docs/host-commands.md"),
        required: enumMembers(
            "src/lib/host-command/host-command.model.ts",
            "HostCommandType",
        ).flatMap((member) => [
            `HostCommandType.${member.name}`,
            member.value,
        ]),
    },
    {
        label: "host command payload shapes",
        doc: readText("docs/host-commands.md"),
        required: payloadInterfaces(
            "src/lib/host-command/host-command.model.ts",
        ),
    },
];

const failures = [];
for (const check of checks) {
    const missing = check.required.filter(
        (token) => !check.doc.includes(token),
    );
    if (missing.length > 0) {
        failures.push(
            `${check.label} missing from docs: ${missing.join(", ")}`,
        );
    }
}

if (failures.length > 0) {
    console.error(
        [
            "Interop catalog documentation is incomplete:",
            ...failures.map((failure) => `- ${failure}`),
            "Update libs/interop/docs/message-catalog.md or libs/interop/docs/host-commands.md.",
        ].join("\n"),
    );
    process.exit(1);
}

console.log("Interop catalog documentation covers every message and host command type.");
