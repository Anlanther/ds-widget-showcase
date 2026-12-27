import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function writeFixture(root, relativePath, content) {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
}

export function createFixture() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-check-"));
    writeFixture(
        root,
        "README.md",
        "# Fixture\n\nSee [docs/index.md](./docs/index.md).\n",
    );
    writeFixture(
        root,
        "docs/index.md",
        [
            "# Documentation Index",
            "",
            "## Root",
            "",
            "| Document | Summary | Read when |",
            "| -------- | ------- | --------- |",
            "| [guide.md](./guide.md) | Guide summary. | Reading the guide. |",
            "",
        ].join("\n"),
    );
    writeFixture(root, "docs/guide.md", "# Guide\n");
    return root;
}

export function withFixture(callback) {
    const root = createFixture();
    try {
        callback(root);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
}

export function addGroupedPackageFixture(root) {
    writeFixture(
        root,
        "docs/index.md",
        [
            "# Documentation Index",
            "",
            "## Root",
            "",
            "| Document | Summary | Read when |",
            "| -------- | ------- | --------- |",
            "| [guide.md](./guide.md) | Guide summary. | Reading the guide. |",
            "",
            "## Groups",
            "",
            "| Document | Summary | Read when |",
            "| -------- | ------- | --------- |",
            "| [apps/docs/index.md](../apps/docs/index.md) | Apps group. | Working in apps. |",
            "",
        ].join("\n"),
    );
    writeFixture(
        root,
        "apps/docs/index.md",
        [
            "# Documentation Index",
            "",
            "## Packages",
            "",
            "| Document | Summary | Read when |",
            "| -------- | ------- | --------- |",
            "| [apps/demo/docs/index.md](../demo/docs/index.md) | Demo package. | Working in demo. |",
            "",
        ].join("\n"),
    );
    writeFixture(root, "apps/demo/project.json", "{}\n");
    writeFixture(
        root,
        "apps/demo/README.md",
        "# Demo\n\nSee [docs/index.md](./docs/index.md).\n",
    );
    writeFixture(root, "apps/demo/docs/index.md", "_No documents yet._\n");
}
