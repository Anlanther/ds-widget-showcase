import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DateService } from "../../date-service.mjs";
import { writePublishedShowcaseReleaseMetadata } from "../environments/showcase-release-metadata.mjs";

const indexTemplatePath = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "index.html",
);

export async function populateGhPagesSite({
    worktreePath,
    sourceDirectory,
    target,
    tag,
    config,
    commit,
}) {
    const targetDirectory = path.join(worktreePath, target);
    await rm(targetDirectory, { recursive: true, force: true });
    await mkdir(targetDirectory, { recursive: true });
    await cp(sourceDirectory, targetDirectory, { recursive: true });

    const now = DateService.now();
    const deployedAt = DateService.toISOString(now);
    if (target === "showcase") {
        await writePublishedShowcaseReleaseMetadata({
            artifactDirectory: targetDirectory,
            deploymentTag: tag,
            deployedAt,
            deployedUrl: config.endpoint,
        });
    }

    await writeFile(path.join(worktreePath, ".nojekyll"), "", "utf8");
    await cp(indexTemplatePath, path.join(worktreePath, "index.html"));

    const deploymentsPath = path.join(worktreePath, "deployments.json");
    let deployments;
    try {
        deployments = JSON.parse(await readFile(deploymentsPath, "utf8"));
    } catch {
        deployments = {};
    }
    deployments[target] = {
        environment: "github-pages",
        tag,
        commit,
        deployedAt,
        deployedAtDisplay: DateService.toLocaleString(now, {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            second: "numeric",
        }),
        url: config.endpoint,
    };
    await writeFile(
        deploymentsPath,
        `${JSON.stringify(deployments, null, 4)}\n`,
        "utf8",
    );
}
