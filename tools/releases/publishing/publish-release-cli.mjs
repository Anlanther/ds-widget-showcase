import path from "node:path";

export function reportPublishRelease(result, workspaceRootPath) {
    const { descriptor, writtenDescriptor, verifyOnly, errors, published } =
        result;
    if (writtenDescriptor?.written) {
        console.log(
            `[releases] Wrote ${path.relative(workspaceRootPath, writtenDescriptor.targetPath)}.`,
        );
    }
    if (verifyOnly) {
        if (errors.length > 0) {
            console.error("[releases] Published asset verification failed:");
            for (const error of errors) {
                console.error(`  - ${error}`);
            }
            return 1;
        }
        console.log(
            `[releases] Verified immutable assets for ${descriptor.projectId} release ${descriptor.releaseId}.`,
        );
        return 0;
    }
    if (errors.length > 0) {
        console.error("[releases] Publishing immutable assets failed:");
        for (const error of errors) {
            console.error(`  - ${error}`);
        }
        return 1;
    }
    for (const item of published) {
        console.log(
            `[releases] ${item.changed ? "Published" : "Reused"} ${item.widget.widgetType}@${item.widget.version} at ${path.relative(workspaceRootPath, item.destination)}`,
        );
    }
    return 0;
}
