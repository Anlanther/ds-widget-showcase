import { DOMAIN_ID_SET } from "../domains.mjs";

export function checkOwnership(inventory, registry) {
    const errors = [];
    for (const project of inventory.projects) {
        const hasOwnershipTags =
            project.projectTags.length > 0 || project.domainTags.length > 0;
        const isWidgetRemote = project.tags.includes("type:widget-remote");
        if (!hasOwnershipTags && !isWidgetRemote) {
            continue;
        }
        if (project.projectTags.length !== 1) {
            errors.push(
                `${project.directory}: expected exactly one project:<id> tag, found ${project.projectTags.length}.`,
            );
        }
        if (project.domainTags.length !== 1) {
            errors.push(
                `${project.directory}: expected exactly one domain:<id> tag, found ${project.domainTags.length}.`,
            );
        }
        if (project.projectId) {
            const record = registry.get(project.projectId);
            if (!record) {
                errors.push(
                    `${project.directory}: project tag "${project.projectId}" is not registered in configuration/projects.`,
                );
            } else if (
                project.domainId &&
                record.domainId !== project.domainId
            ) {
                errors.push(
                    `${project.directory}: domain tag "${project.domainId}" does not match registry domain "${record.domainId}" for project "${record.projectId}".`,
                );
            }
        }
        if (project.domainId && !DOMAIN_ID_SET.has(project.domainId)) {
            errors.push(
                `${project.directory}: domain tag "${project.domainId}" is not in the provisional domain taxonomy.`,
            );
        }
    }
    return errors;
}
