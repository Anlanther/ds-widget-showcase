export const widgetRule = {
    apply(changed, readModel, selection) {
        const widgetDirectory = [...readModel.widgetDirectoryToProject.keys()].find(
            (directory) =>
                changed === directory || changed.startsWith(`${directory}/`),
        );
        if (!widgetDirectory) {
            return false;
        }
        const projectId = readModel.widgetDirectoryToProject.get(widgetDirectory);
        const reason = `${changed} changes widget ${widgetDirectory}`;
        selection.addSuitesForProject(projectId, reason);
        for (const target of readModel.widgetE2eTargets) {
            if (target.directory === widgetDirectory) {
                selection.addWidgetE2e(target, reason);
            }
        }
        return true;
    },
};
