export const PathExclusion = Object.freeze({
    WorkflowDefinitions: Object.freeze({
        prefix: ".github/workflows/",
        reason: "workflow only",
    }),
});

const PATH_EXCLUSIONS = Object.freeze(Object.values(PathExclusion));

export function findPathExclusion(changed) {
    return PATH_EXCLUSIONS.find((exclusion) =>
        changed.startsWith(exclusion.prefix),
    );
}
