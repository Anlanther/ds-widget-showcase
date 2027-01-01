import { parseCliArgs } from "../../shared/cli/cli-args.mjs";

const DEPLOY_PROJECT_OPTION_DEFINITIONS = [
    {
        key: "plan",
        flags: ["--plan"],
        type: "string",
        defaultValue: "deployment-plan.json",
    },
    {
        key: "project",
        flags: ["--project"],
        type: "string",
        env: "DEPLOY_PROJECT_ID",
        defaultValue: null,
    },
    {
        key: "environment",
        flags: ["--environment"],
        type: "string",
        env: "WIDGET_DEPLOY_ENVIRONMENT",
        defaultValue: null,
    },
    {
        key: "verifyBuilds",
        flags: ["--verify-builds"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "githubSummary",
        flags: ["--github-summary"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "json",
        flags: ["--json"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "buildRoot",
        flags: ["--build-root"],
        type: "string",
        defaultValue: null,
    },
    {
        key: "outputRoot",
        flags: ["--output-root"],
        type: "string",
        defaultValue: null,
    },
];

export function parseArguments(argv, env = process.env) {
    const options = parseCliArgs(argv, DEPLOY_PROJECT_OPTION_DEFINITIONS, {
        env,
    });
    if (!options.project) {
        throw new Error("Provide --project <projectId> or DEPLOY_PROJECT_ID.");
    }
    return options;
}
