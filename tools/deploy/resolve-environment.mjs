import { appendFileSync } from "node:fs";
import { parseCliArgs } from "../shared/cli/cli-args.mjs";
import {
    deploymentEnvironmentVariables,
    resolveEnvironment,
} from "./environments.mjs";

const RESOLVE_OPTION_DEFINITIONS = [
    {
        key: "environment",
        flags: ["--environment"],
        type: "string",
        env: "DEPLOY_ENVIRONMENT",
        defaultValue: "github-pages",
        missingValue: "allow",
    },
    {
        key: "target",
        flags: ["--target"],
        type: "string",
        defaultValue: null,
        missingValue: "allow",
    },
    {
        key: "githubEnv",
        flags: ["--github-env"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "json",
        flags: ["--json"],
        type: "boolean",
        defaultValue: false,
    },
];

function parseArguments(argv) {
    const options = parseCliArgs(argv, RESOLVE_OPTION_DEFINITIONS, {
        env: process.env,
        allowInlineValues: false,
    });
    if (!options.target) {
        throw new Error("Provide --target showcase or --target storybook.");
    }
    return options;
}

const options = parseArguments(process.argv.slice(2));
const config = resolveEnvironment({
    environment: options.environment,
    target: options.target,
});

if (options.githubEnv) {
    const githubEnvPath = process.env["GITHUB_ENV"];
    if (!githubEnvPath) {
        throw new Error(
            "--github-env requires the GITHUB_ENV environment variable.",
        );
    }
    const lines = Object.entries(deploymentEnvironmentVariables(config))
        .map(([key, value]) => `${key}=${value}`)
        .join("\n");
    appendFileSync(githubEnvPath, `${lines}\n`, "utf8");
}

if (options.json) {
    console.log(JSON.stringify(config, null, 4));
} else {
    console.log(
        `[deploy] Resolved ${config.environment}/${config.target} -> ${config.endpoint} (base path ${config.basePath})`,
    );
}
