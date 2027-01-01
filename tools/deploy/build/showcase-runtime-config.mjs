import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DateService } from "../../date-service.mjs";
import { currentCommit, workspaceRoot } from "../repository/git.mjs";

async function readPackageVersion() {
    try {
        const raw = await readFile(
            path.join(workspaceRoot, "package.json"),
            "utf8",
        );
        const parsed = JSON.parse(raw);
        return typeof parsed.version === "string" &&
            parsed.version.trim().length > 0
            ? parsed.version.trim()
            : null;
    } catch {
        return null;
    }
}

export async function writeShowcaseRuntimeConfig({ config }) {
    const outputDirectory = path.join(
        workspaceRoot,
        "dist/apps/showcase/browser",
    );
    const runtimeConfig = {
        ...config.runtimeConfig,
        release: {
            environment: config.environment,
            version: await readPackageVersion(),
            commit: currentCommit(),
            builtAt: DateService.nowISO(),
        },
    };
    const configPath = path.join(outputDirectory, "runtime-config.json");
    await mkdir(outputDirectory, { recursive: true });
    await writeFile(
        configPath,
        `${JSON.stringify(runtimeConfig, null, 4)}\n`,
        "utf8",
    );
    console.log(`[deploy] Wrote ${configPath}`);
}
