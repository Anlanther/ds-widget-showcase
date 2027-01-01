import { resolveEnvironment } from "../environments/site-environments.mjs";
import { parseEnvironmentArgument, runNxCommand } from "./target-build.mjs";

export function buildStorybook({ environment }) {
    const config = resolveEnvironment({ environment, target: "storybook" });
    console.log(
        `[deploy] Building Storybook for ${config.environment} at ${config.basePath}`,
    );
    return runNxCommand(
        [
            "run",
            "design-system:build-storybook",
            "--configuration=ci",
            "--skip-nx-cache",
        ],
        { env: { STORYBOOK_BASE_PATH: config.basePath } },
    );
}

export function runStorybookBuild(argv = process.argv.slice(2)) {
    const environment = parseEnvironmentArgument(argv);
    return buildStorybook({ environment });
}
