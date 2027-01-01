import assert from "node:assert/strict";
import test from "node:test";
import { parseArguments } from "./deployment-cli-options.mjs";

test("parses defaults, aliases, inline values and rejects malformed arguments", () => {
    assert.deepEqual(parseArguments([], {}), {
        environment: "mock",
        selection: {
            domain: "",
            project: "",
            app: "",
            widgetGroup: "",
            widget: "",
        },
        version: "",
        reason: "",
        plan: null,
        githubOutput: false,
        githubSummary: false,
        json: false,
    });
    const options = parseArguments(
        [
            "--environment",
            "mock",
            "--domains=investment-research",
            "--domain",
            "core",
            "--projects",
            "issuer-research",
            "--project=order-execution",
            "--apps",
            "core-dashboard",
            "--widget-groups",
            "issuer-research",
            "--widgets=credit-ratings",
            "--version=1.2.3",
            "--reason",
            "Inline",
            "--plan=plan.json",
        ],
        { WIDGET_DEPLOY_DOMAIN: "ignored", WIDGET_DEPLOY_PROJECT: "ignored" },
    );
    assert.deepEqual(options, {
        environment: "mock",
        selection: {
            domain: "investment-research,core",
            project: "issuer-research,order-execution",
            app: "core-dashboard",
            widgetGroup: "issuer-research",
            widget: "credit-ratings",
        },
        version: "1.2.3",
        reason: "Inline",
        plan: "plan.json",
        githubOutput: false,
        githubSummary: false,
        json: false,
    });
    assert.throws(
        () => parseArguments(["--environment"], {}),
        /Missing value for --environment\./,
    );
    assert.throws(
        () => parseArguments(["positional"], {}),
        /Unknown argument "positional"\./,
    );
    assert.throws(
        () => parseArguments(["--bogus"], {}),
        /Unknown argument "--bogus"\./,
    );
});

test("parses workflow inputs from environment variables and CLI flags", () => {
    const fromEnv = parseArguments([], {
        WIDGET_DEPLOY_ENVIRONMENT: "mock",
        WIDGET_DEPLOY_DOMAIN: "investment-research",
        WIDGET_DEPLOY_PROJECT: "",
        WIDGET_DEPLOY_APP: "core-dashboard",
        WIDGET_DEPLOY_WIDGET_GROUP: "issuer-research",
        WIDGET_DEPLOY_WIDGET: "credit-ratings",
        WIDGET_DEPLOY_VERSION: "1.0.0",
        WIDGET_DEPLOY_REASON: "Env reason",
    });
    assert.equal(fromEnv.environment, "mock");
    assert.deepEqual(fromEnv.selection, {
        domain: "investment-research",
        project: "",
        app: "core-dashboard",
        widgetGroup: "issuer-research",
        widget: "credit-ratings",
    });
    assert.equal(fromEnv.version, "1.0.0");
    assert.equal(fromEnv.reason, "Env reason");

    const fromCli = parseArguments(
        [
            "--environment",
            "mock",
            "--domain=investment-research",
            "--project",
            "order-execution",
            "--plan",
            "deployment-plan.json",
            "--github-output",
            "--github-summary",
            "--json",
        ],
        { WIDGET_DEPLOY_DOMAIN: "ignored", WIDGET_DEPLOY_PROJECT: "ignored" },
    );
    assert.equal(fromCli.environment, "mock");
    assert.equal(fromCli.selection.domain, "investment-research");
    assert.equal(fromCli.selection.project, "order-execution");
    assert.equal(fromCli.plan, "deployment-plan.json");
    assert.equal(fromCli.githubOutput, true);
    assert.equal(fromCli.githubSummary, true);
    assert.equal(fromCli.json, true);
});
