import path from "node:path";

const LIFECYCLE_SPEC = "tests/widgets/widget-lifecycle.spec.ts";

export const lifecycleRule = {
    apply(changed, readModel, selection) {
        if (
            !changed.startsWith("configuration/widgets/") ||
            !changed.endsWith(".json")
        ) {
            return false;
        }
        const widgetType = path.basename(changed, ".json");
        const projectId = readModel.widgetTypeToProject.get(widgetType);
        const reason = `${changed} changes lifecycle record`;
        if (projectId) {
            selection.addSuitesForProject(projectId, reason);
        }
        selection.addSuiteForSpec(LIFECYCLE_SPEC, reason);
        return true;
    },
};
