import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function applyPublishedReleaseMetadata(runtimeConfig, metadata) {
    const release = isRecord(runtimeConfig.release)
        ? runtimeConfig.release
        : {};
    return {
        ...runtimeConfig,
        release: {
            ...release,
            deploymentTag: metadata.deploymentTag ?? null,
            deployedAt: metadata.deployedAt ?? null,
            deployedUrl: metadata.deployedUrl ?? null,
        },
    };
}

export async function writePublishedShowcaseReleaseMetadata({
    artifactDirectory,
    deploymentTag,
    deployedAt,
    deployedUrl,
}) {
    const configPath = path.join(artifactDirectory, "runtime-config.json");
    let rawConfig;
    try {
        rawConfig = await readFile(configPath, "utf8");
    } catch (error) {
        throw new Error(
            `Showcase artifact is missing runtime-config.json: ${configPath}`,
            { cause: error },
        );
    }
    let runtimeConfig;
    try {
        runtimeConfig = JSON.parse(rawConfig);
    } catch (error) {
        throw new Error(
            `Showcase runtime-config.json is not valid JSON: ${configPath}`,
            { cause: error },
        );
    }
    if (!isRecord(runtimeConfig)) {
        throw new Error(
            `Showcase runtime-config.json must contain a JSON object: ${configPath}`,
        );
    }
    const updated = applyPublishedReleaseMetadata(runtimeConfig, {
        deploymentTag,
        deployedAt,
        deployedUrl,
    });
    await writeFile(
        configPath,
        `${JSON.stringify(updated, null, 4)}\n`,
        "utf8",
    );
}
