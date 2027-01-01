import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const DEPLOY_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);
const WORKSPACE_ROOT = path.resolve(DEPLOY_ROOT, "../..");

function runScript(script, args, env = {}) {
    return spawnSync(
        process.execPath,
        [path.join(DEPLOY_ROOT, script), ...args],
        {
            cwd: WORKSPACE_ROOT,
            encoding: "utf8",
            env: { ...process.env, ...env },
        },
    );
}

function assertCliError(result, pattern) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, pattern);
}

for (const script of ["publish-github-pages.mjs"]) {
    test(`${script} rejects malformed arguments and missing values`, () => {
        assertCliError(
            runScript(script, ["--bogus"]),
            /Unknown argument "--bogus"\./,
        );
        assertCliError(
            runScript(script, ["--target=showcase"]),
            /Unknown argument "--target=showcase"\./,
        );
        assertCliError(
            runScript(script, ["--target"]),
            /Provide a lowercase --target such as showcase\./,
        );
        assertCliError(
            runScript(script, ["--target", "Bad"]),
            /Provide a lowercase --target such as showcase\./,
        );
        assertCliError(
            runScript(script, ["--target", "showcase"]),
            /Provide the built artifact directory with --source\./,
        );
    });
}

test("resolve-environment rejects malformed arguments and honours env fallback", () => {
    assertCliError(
        runScript("resolve-environment.mjs", ["--bogus"]),
        /Unknown argument "--bogus"\./,
    );
    assertCliError(
        runScript("resolve-environment.mjs", ["--target=showcase"]),
        /Unknown argument "--target=showcase"\./,
    );
    assertCliError(
        runScript("resolve-environment.mjs", []),
        /Provide --target showcase or --target storybook\./,
    );
    assertCliError(
        runScript("resolve-environment.mjs", ["--target", "showcase"], {
            DEPLOY_ENVIRONMENT: "preview",
            GITHUB_REPOSITORY: "acme/widgets",
        }),
        /Unknown deployment environment "preview"\./,
    );
    const resolved = runScript(
        "resolve-environment.mjs",
        ["--target", "showcase", "--environment"],
        {
            DEPLOY_ENVIRONMENT: "preview",
            GITHUB_REPOSITORY: "acme/widgets",
        },
    );
    assert.equal(resolved.status, 0);
    assert.match(resolved.stdout, /Resolved github-pages\/showcase/);
});

test("serve-static rejects malformed arguments, missing values and invalid ports", () => {
    assertCliError(
        runScript("serve-static.mjs", ["--bogus"]),
        /Unknown argument "--bogus"\./,
    );
    assertCliError(
        runScript("serve-static.mjs", ["--root", ".", "--port=5000"]),
        /Unknown argument "--port=5000"\./,
    );
    assertCliError(
        runScript("serve-static.mjs", ["--root"]),
        /Missing required --root argument\./,
    );
    assertCliError(
        runScript("serve-static.mjs", []),
        /Missing required --root argument\./,
    );
    assertCliError(
        runScript("serve-static.mjs", ["--root", ".", "--port", "abc"]),
        /Invalid port "NaN"\./,
    );
    assertCliError(
        runScript("serve-static.mjs", ["--root", ".", "--port", "0"]),
        /Invalid port "0"\./,
    );
});
