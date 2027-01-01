import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);
const hostManifestPath = path.join(
    workspaceRoot,
    "apps/showcase/public/module-federation.manifest.json",
);
const showcaseProjectPath = path.join(
    workspaceRoot,
    "apps/showcase/project.json",
);
const ANSI_ESCAPE_PATTERN = new RegExp(
    `${String.fromCharCode(27)}\\[[0-9;]*m`,
    "g",
);

function stripAnsi(output) {
    return output.replace(ANSI_ESCAPE_PATTERN, "");
}

function runGenerator(args) {
    return spawnSync(
        "npx",
        [
            "nx",
            "g",
            "@workspace/widget-plugin:widget-library",
            ...args,
            "--interactive=false",
        ],
        {
            cwd: workspaceRoot,
            encoding: "utf8",
            env: {
                ...process.env,
                NX_TUI: "false",
                NX_DAEMON: "false",
            },
            timeout: 120000,
        },
    );
}

test("dry-run generates a grouped remote without changing host files", () => {
    const manifestBefore = readFileSync(hostManifestPath, "utf8");
    const showcaseBefore = readFileSync(showcaseProjectPath, "utf8");

    const result = runGenerator([
        "notes",
        "--project=showcase-examples",
        "--group=data-display",
        "--dry-run",
    ]);
    const output = stripAnsi(`${result.stdout ?? ""}${result.stderr ?? ""}`);

    assert.equal(result.status, 0, output);
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/project\.json/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/README\.md/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/storybook\/notes\.stories\.ts/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/storybook\/mocks\/story-args\.mocks\.ts/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/storybook\/mocks\/spies\.mocks\.ts/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/storybook\/mocks\/index\.ts/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/storybook\/docs\/index\.ts/,
    );
    assert.match(
        output,
        /CREATE apps\/widgets\/core\/data-display\/notes\/storybook\/tsconfig\.json/,
    );
    assert.doesNotMatch(
        output,
        /UPDATE apps\/showcase\/public\/module-federation\.manifest\.json/,
    );
    assert.doesNotMatch(output, /UPDATE apps\/showcase\/project\.json/);
    assert.equal(readFileSync(hostManifestPath, "utf8"), manifestBefore);
    assert.equal(readFileSync(showcaseProjectPath, "utf8"), showcaseBefore);
});

test("rejects an unregistered project", () => {
    const result = runGenerator([
        "notes",
        "--project=missing-project",
        "--group=data-display",
        "--dry-run",
    ]);
    const output = stripAnsi(`${result.stdout ?? ""}${result.stderr ?? ""}`);
    assert.notEqual(result.status, 0, output);
    assert.match(output, /Unknown project "missing-project"/);
});
