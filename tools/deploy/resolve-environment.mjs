import { appendFileSync } from "node:fs";
import {
    deploymentEnvironmentVariables,
    resolveEnvironment,
} from "./environments.mjs";

function parseArguments(argv) {
    const options = {
        environment: process.env["DEPLOY_ENVIRONMENT"] ?? "github-pages",
        target: null,
        githubEnv: false,
        json: false,
    };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        const next = argv[index + 1];
        if (argument === "--environment") {
            options.environment = next;
            index += 1;
        } else if (argument === "--target") {
            options.target = next;
            index += 1;
        } else if (argument === "--github-env") {
            options.githubEnv = true;
        } else if (argument === "--json") {
            options.json = true;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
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
