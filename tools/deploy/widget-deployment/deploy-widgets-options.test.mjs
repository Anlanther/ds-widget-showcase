import assert from "node:assert/strict";
import test from "node:test";
import { parseArguments } from "./deploy-widgets-options.mjs";

test("parses deploy arguments, environment fallbacks and rejects invalid input", () => {
    assert.deepEqual(
        parseArguments([], {
            DEPLOY_PROJECT_ID: "showcase-examples",
            WIDGET_DEPLOY_ENVIRONMENT: "mock",
        }),
        {
            plan: "deployment-plan.json",
            project: "showcase-examples",
            environment: "mock",
            verifyBuilds: false,
            githubSummary: false,
            json: false,
            buildRoot: null,
            outputRoot: null,
        },
    );
    assert.deepEqual(
        parseArguments(
            [
                "--plan",
                "plan.json",
                "--project=showcase-examples",
                "--environment",
                "mock",
                "--build-root=build",
                "--output-root",
                "out",
                "--verify-builds",
                "--github-summary",
                "--json",
            ],
            {},
        ),
        {
            plan: "plan.json",
            project: "showcase-examples",
            environment: "mock",
            verifyBuilds: true,
            githubSummary: true,
            json: true,
            buildRoot: "build",
            outputRoot: "out",
        },
    );
    assert.throws(
        () => parseArguments(["--plan"], {}),
        /Missing value for --plan\./,
    );
    assert.throws(
        () => parseArguments(["--project"], {}),
        /Missing value for --project\./,
    );
    assert.throws(
        () => parseArguments(["--bogus"], { DEPLOY_PROJECT_ID: "p" }),
        /Unknown argument "--bogus"\./,
    );
    assert.throws(
        () => parseArguments(["positional"], { DEPLOY_PROJECT_ID: "p" }),
        /Unknown argument "positional"\./,
    );
    assert.throws(
        () => parseArguments([], {}),
        /Provide --project <projectId> or DEPLOY_PROJECT_ID\./,
    );
    assert.throws(
        () => parseArguments(["--project="], {}),
        /Provide --project <projectId> or DEPLOY_PROJECT_ID\./,
    );
});
