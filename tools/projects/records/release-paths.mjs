import fs from "node:fs";
import path from "node:path";
import { isNonEmptyString } from "../../shared/validation/validation.mjs";

export function fileExists(workspaceRoot, relativePath) {
    return (
        isNonEmptyString(relativePath) &&
        fs.existsSync(path.join(workspaceRoot, relativePath))
    );
}

export function releaseFileExists(workspaceRoot, projectId, releaseId) {
    return (
        isNonEmptyString(projectId) &&
        isNonEmptyString(releaseId) &&
        fileExists(
            workspaceRoot,
            `configuration/releases/${projectId}/${releaseId}.json`,
        )
    );
}
