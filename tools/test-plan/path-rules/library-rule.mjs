export const libraryRule = {
    apply(changed, readModel, selection) {
        if (changed.startsWith("libs/widget-kit/")) {
            const sharedPackage = readModel.sharedPackages.find(
                (candidate) =>
                    changed === candidate.path ||
                    changed.startsWith(`${candidate.path}/`),
            );
            if (sharedPackage) {
                const reason = `${changed} changes shared package ${sharedPackage.package}`;
                for (const spec of sharedPackage.consumerSuites ?? []) {
                    selection.addSuiteForSpec(spec, reason);
                }
                if ((sharedPackage.consumerSuites ?? []).length === 0) {
                    selection.addSuitesForProject(
                        sharedPackage.ownerProjectId,
                        reason,
                    );
                }
                return true;
            }
        }
        const libraryDirectory = [...readModel.projectsByDirectory.keys()].find(
            (directory) =>
                directory.startsWith("libs/") &&
                (changed === directory || changed.startsWith(`${directory}/`)),
        );
        if (!libraryDirectory) {
            return false;
        }
        selection.addSuitesForProject(
            readModel.projectsByDirectory.get(libraryDirectory),
            `${changed} changes library ${libraryDirectory}`,
        );
        return true;
    },
};
