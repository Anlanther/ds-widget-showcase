import fs from "node:fs";
import path from "node:path";
import { computeDirectoryDigest } from "../../releases/publishing/registry-assets.mjs";

export function stageWidgetAssets({
    planWidget,
    projectOutputDir,
    sourceDirectory,
}) {
    const digest = computeDirectoryDigest(sourceDirectory);
    const stagedDirectory = path.join(
        projectOutputDir,
        "widgets",
        planWidget.widgetType,
        planWidget.version,
    );
    fs.rmSync(stagedDirectory, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(stagedDirectory), { recursive: true });
    fs.cpSync(sourceDirectory, stagedDirectory, { recursive: true });
    const stagedDigest = computeDirectoryDigest(stagedDirectory);
    if (stagedDigest !== digest) {
        throw new Error(
            `Staged mock assets for "${planWidget.widgetType}" have digest ${stagedDigest}, expected ${digest}.`,
        );
    }
    return { digest, stagedDirectory };
}
