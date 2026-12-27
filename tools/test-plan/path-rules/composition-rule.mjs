const WORKFLOW_SPECS = [
    "tests/compositions/workflow-expansion.spec.ts",
    "tests/compositions/composition-authoring.spec.ts",
];

const RESEARCH_WORKSPACE_SPEC = "tests/compositions/research-workspace.spec.ts";

const PILOT_WIDGET_TYPES = new Set([
    "security-search",
    "credit-ratings",
    "portfolio-exposure",
]);

export const compositionRule = {
    apply(changed, readModel, selection) {
        const composition = readModel.appCompositions.find(
            (candidate) =>
                changed === candidate.directory ||
                changed.startsWith(`${candidate.directory}/`),
        );
        if (!composition) {
            return false;
        }
        const reason = `${changed} changes composition ${composition.directory}`;
        if (composition.ownerProjectId) {
            selection.addSuitesForProject(composition.ownerProjectId, reason);
        }
        for (const widgetType of composition.widgetTypes) {
            const projectId = readModel.widgetTypeToProject.get(widgetType);
            if (projectId) {
                selection.addSuitesForProject(projectId, reason);
            }
        }
        for (const spec of WORKFLOW_SPECS) {
            selection.addSuiteForSpec(spec, reason);
        }
        if (
            composition.widgetTypes.some((widgetType) =>
                PILOT_WIDGET_TYPES.has(widgetType),
            )
        ) {
            selection.addSuiteForSpec(RESEARCH_WORKSPACE_SPEC, reason);
        }
        return true;
    },
};
