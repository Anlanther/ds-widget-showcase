import { resolveEnvironment } from "../environments/site-environments.mjs";
import { writeShowcaseRuntimeConfig } from "./showcase-runtime-config.mjs";
import { parseEnvironmentArgument, runNxCommand } from "./target-build.mjs";

export async function buildShowcase({ environment }) {
    const config = resolveEnvironment({ environment, target: "showcase" });
    console.log(
        `[deploy] Building showcase for ${config.environment} at ${config.basePath}`,
    );
    const status = runNxCommand(["build", "showcase", "--skip-nx-cache"], {
        env: { SHOWCASE_BASE_HREF: config.basePath },
    });
    if (status !== 0) {
        return status;
    }
    await writeShowcaseRuntimeConfig({ config });
    return 0;
}

export async function runShowcaseBuild(argv = process.argv.slice(2)) {
    const environment = parseEnvironmentArgument(argv);
    return buildShowcase({ environment });
}
