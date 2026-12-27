import {
    isNonEmptyString,
    isNonNegativeInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";

const CROSS_DOMAIN_REUSE_FIELDS = [
    "workflowsTotal",
    "crossDomainWorkflows",
    "crossDomainPlacements",
    "widgetTypesReusedAcrossWorkflows",
    "sharedPackagesWithMultipleConsumers",
];

export function summarizeCrossDomainReuse({
    definitions,
    inventory,
    registry,
}) {
    const widgetProjects = new Map();
    for (const widget of inventory?.widgets ?? []) {
        const widgetType = widget?.metadata?.type;
        if (isNonEmptyString(widgetType)) {
            widgetProjects.set(widgetType, widget.projectId ?? null);
        }
    }
    const widgetWorkflowUsage = new Map();
    let crossDomainWorkflows = 0;
    let crossDomainPlacements = 0;
    const workflowsTotal = definitions.length;
    for (const definition of definitions) {
        const workflowId = isNonEmptyString(definition.workflowId)
            ? definition.workflowId
            : "";
        const ownerProjectId = definition.ownerProjectId;
        const projectsInWorkflow = new Set();
        for (const workspace of definition.workspaces ?? []) {
            for (const placement of workspace?.placements ?? []) {
                const widgetType = placement?.widgetType;
                if (!isNonEmptyString(widgetType)) {
                    continue;
                }
                const widgetProjectId = widgetProjects.get(widgetType);
                if (widgetProjectId) {
                    projectsInWorkflow.add(widgetProjectId);
                    if (
                        isNonEmptyString(ownerProjectId) &&
                        widgetProjectId !== ownerProjectId
                    ) {
                        crossDomainPlacements += 1;
                    }
                }
                if (!widgetWorkflowUsage.has(widgetType)) {
                    widgetWorkflowUsage.set(widgetType, new Set());
                }
                if (workflowId) {
                    widgetWorkflowUsage.get(widgetType).add(workflowId);
                }
            }
        }
        if (projectsInWorkflow.size > 1) {
            crossDomainWorkflows += 1;
        }
    }
    const widgetTypesReusedAcrossWorkflows = Array.from(
        widgetWorkflowUsage.values(),
    ).filter((workflowIds) => workflowIds.size > 1).length;
    let sharedPackagesWithMultipleConsumers = 0;
    for (const record of registry?.values?.() ?? []) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            if ((sharedPackage.supportedConsumers ?? []).length > 1) {
                sharedPackagesWithMultipleConsumers += 1;
            }
        }
    }
    return {
        workflowsTotal,
        crossDomainWorkflows,
        crossDomainPlacements,
        widgetTypesReusedAcrossWorkflows,
        sharedPackagesWithMultipleConsumers,
    };
}

export function validateCrossDomainReuse(
    crossDomainReuse,
    { definitions, inventory, registry },
) {
    if (!isRecord(crossDomainReuse)) {
        return crossDomainReuse === undefined
            ? []
            : ["metrics.crossDomainReuse must be an object."];
    }
    const errors = [];
    for (const field of CROSS_DOMAIN_REUSE_FIELDS) {
        if (!isNonNegativeInteger(crossDomainReuse[field])) {
            errors.push(
                `metrics.crossDomainReuse.${field} must be a non-negative integer.`,
            );
        }
    }
    if (inventory && registry) {
        const computed = summarizeCrossDomainReuse({
            definitions,
            inventory,
            registry,
        });
        for (const field of CROSS_DOMAIN_REUSE_FIELDS) {
            if (
                isNonNegativeInteger(crossDomainReuse[field]) &&
                crossDomainReuse[field] !== computed[field]
            ) {
                errors.push(
                    `metrics.crossDomainReuse.${field} is stale: recorded ${crossDomainReuse[field]}, computed ${computed[field]}.`,
                );
            }
        }
    }
    return errors;
}
