const MAX_GRID_COLUMNS = 12;
const VERSIONED_MESSAGE_PATTERN = /\.v\d+$/;

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function isNonNegativeInteger(value) {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
    return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function hasProject(registry, projectId) {
    if (registry instanceof Map) {
        return registry.has(projectId);
    }
    return Object.hasOwn(registry ?? {}, projectId);
}

export function validateCompositionDefinition(
    definition,
    { apps, catalogue, registry, workflowId } = {},
) {
    const errors = [];
    if (!isRecord(definition)) {
        return ["Composition definition must be a JSON object."];
    }
    if (definition["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const declaredWorkflowId = definition["workflowId"];
    if (!isNonEmptyString(declaredWorkflowId)) {
        errors.push("workflowId must be a non-empty string.");
    } else if (workflowId && declaredWorkflowId !== workflowId) {
        errors.push(`workflowId must match "${workflowId}".`);
    }
    const appId = definition["appId"];
    if (!isNonEmptyString(appId)) {
        errors.push("appId must be a non-empty string.");
    }
    const ownerProjectId = definition["ownerProjectId"];
    if (!isNonEmptyString(ownerProjectId)) {
        errors.push("ownerProjectId must be a non-empty string.");
    } else if (registry && !hasProject(registry, ownerProjectId)) {
        errors.push(
            `ownerProjectId "${ownerProjectId}" is not registered in configuration/projects.`,
        );
    }
    const catalogueByType = new Map(
        (catalogue ?? []).map((widget) => [widget.widgetType, widget]),
    );
    const appList = Array.isArray(apps) ? apps : [];
    const app = appList.find((candidate) => candidate.id === appId);
    if (appId && !app) {
        errors.push(`appId "${appId}" is not in the seeded app catalog.`);
    }
    const workspaces = definition["workspaces"];
    if (!Array.isArray(workspaces) || workspaces.length === 0) {
        errors.push("workspaces must be a non-empty array.");
        return errors;
    }
    const placementIds = new Set();
    workspaces.forEach((workspace, workspaceIndex) => {
        const prefix = `workspaces[${workspaceIndex}]`;
        if (!isRecord(workspace)) {
            errors.push(`${prefix} must be an object.`);
            return;
        }
        const workspaceKey = workspace["key"];
        if (!isNonEmptyString(workspaceKey)) {
            errors.push(`${prefix}.key must be a non-empty string.`);
        } else if (
            app &&
            !app.workspaces.some((item) => item.key === workspaceKey)
        ) {
            errors.push(
                `${prefix}.key "${workspaceKey}" is not a workspace of app "${appId}".`,
            );
        }
        const widgetTypes = workspace["widgetTypes"];
        let workspaceWidgetTypes = [];
        if (
            !Array.isArray(widgetTypes) ||
            widgetTypes.length === 0 ||
            !widgetTypes.every(isNonEmptyString)
        ) {
            errors.push(
                `${prefix}.widgetTypes must be a non-empty array of widget type IDs.`,
            );
        } else {
            workspaceWidgetTypes = widgetTypes;
            if (new Set(widgetTypes).size !== widgetTypes.length) {
                errors.push(
                    `${prefix}.widgetTypes must not contain duplicates.`,
                );
            }
            for (const widgetType of widgetTypes) {
                const widget = catalogueByType.get(widgetType);
                if (catalogue && !widget) {
                    errors.push(
                        `${prefix}.widgetTypes references unknown widget type "${widgetType}".`,
                    );
                } else if (
                    widget &&
                    widget.projectId &&
                    registry &&
                    !hasProject(registry, widget.projectId)
                ) {
                    errors.push(
                        `${prefix}.widgetTypes references widget type "${widgetType}" from unregistered project "${widget.projectId}".`,
                    );
                }
            }
        }
        const placements = workspace["placements"];
        const placedTypes = new Set();
        if (!Array.isArray(placements) || placements.length === 0) {
            errors.push(`${prefix}.placements must be a non-empty array.`);
        } else {
            placements.forEach((placement, placementIndex) => {
                const placementPrefix = `${prefix}.placements[${placementIndex}]`;
                if (!isRecord(placement)) {
                    errors.push(`${placementPrefix} must be an object.`);
                    return;
                }
                const placementId = placement["placementId"];
                if (!isNonEmptyString(placementId)) {
                    errors.push(
                        `${placementPrefix}.placementId must be a non-empty string.`,
                    );
                } else if (placementIds.has(placementId)) {
                    errors.push(
                        `${placementPrefix}.placementId "${placementId}" is not unique.`,
                    );
                } else {
                    placementIds.add(placementId);
                }
                const widgetType = placement["widgetType"];
                if (!isNonEmptyString(widgetType)) {
                    errors.push(
                        `${placementPrefix}.widgetType must be a non-empty string.`,
                    );
                } else {
                    placedTypes.add(widgetType);
                    if (!workspaceWidgetTypes.includes(widgetType)) {
                        errors.push(
                            `${placementPrefix}.widgetType "${widgetType}" is not listed in ${prefix}.widgetTypes.`,
                        );
                    }
                    if (catalogue && !catalogueByType.has(widgetType)) {
                        errors.push(
                            `${placementPrefix}.widgetType "${widgetType}" is not in the candidate widget catalogue.`,
                        );
                    }
                }
                const x = placement["x"];
                const y = placement["y"];
                const cols = placement["cols"];
                const rows = placement["rows"];
                if (
                    !isNonNegativeInteger(x) ||
                    !isNonNegativeInteger(y) ||
                    !isPositiveInteger(cols) ||
                    !isPositiveInteger(rows)
                ) {
                    errors.push(
                        `${placementPrefix} must declare integer x and y of 0 or more and positive integer cols and rows.`,
                    );
                } else if (
                    cols > MAX_GRID_COLUMNS ||
                    x + cols > MAX_GRID_COLUMNS
                ) {
                    errors.push(
                        `${placementPrefix} must fit inside ${MAX_GRID_COLUMNS} grid columns.`,
                    );
                }
            });
        }
        for (const widgetType of workspaceWidgetTypes) {
            if (!placedTypes.has(widgetType)) {
                errors.push(
                    `${prefix}.widgetTypes entry "${widgetType}" has no placement.`,
                );
            }
        }
        const requiredLinks = workspace["requiredLinks"];
        if (!Array.isArray(requiredLinks)) {
            errors.push(`${prefix}.requiredLinks must be an array.`);
        } else {
            requiredLinks.forEach((link, linkIndex) => {
                const linkPrefix = `${prefix}.requiredLinks[${linkIndex}]`;
                if (!isRecord(link)) {
                    errors.push(`${linkPrefix} must be an object.`);
                    return;
                }
                const message = link["message"];
                if (!isNonEmptyString(message)) {
                    errors.push(
                        `${linkPrefix}.message must be a non-empty string.`,
                    );
                    return;
                }
                if (!VERSIONED_MESSAGE_PATTERN.test(message)) {
                    errors.push(
                        `${linkPrefix}.message "${message}" must include a wire version suffix such as .v1.`,
                    );
                }
                const publisher = link["publisher"];
                if (!isNonEmptyString(publisher)) {
                    errors.push(
                        `${linkPrefix}.publisher must be a non-empty string.`,
                    );
                } else {
                    if (!workspaceWidgetTypes.includes(publisher)) {
                        errors.push(
                            `${linkPrefix}.publisher "${publisher}" is not placed in this workspace.`,
                        );
                    }
                    const widget = catalogueByType.get(publisher);
                    if (widget && !widget.publishes.includes(message)) {
                        errors.push(
                            `${linkPrefix}.publisher "${publisher}" does not publish "${message}".`,
                        );
                    }
                }
                const subscribers = link["subscribers"];
                if (
                    !Array.isArray(subscribers) ||
                    subscribers.length === 0 ||
                    !subscribers.every(isNonEmptyString)
                ) {
                    errors.push(
                        `${linkPrefix}.subscribers must be a non-empty array of widget type IDs.`,
                    );
                    return;
                }
                if (new Set(subscribers).size !== subscribers.length) {
                    errors.push(
                        `${linkPrefix}.subscribers must not contain duplicates.`,
                    );
                }
                for (const subscriber of subscribers) {
                    if (!workspaceWidgetTypes.includes(subscriber)) {
                        errors.push(
                            `${linkPrefix}.subscriber "${subscriber}" is not placed in this workspace.`,
                        );
                    }
                    const widget = catalogueByType.get(subscriber);
                    if (widget && !widget.subscribes.includes(message)) {
                        errors.push(
                            `${linkPrefix}.subscriber "${subscriber}" does not subscribe to "${message}".`,
                        );
                    }
                }
            });
        }
    });
    return errors;
}
