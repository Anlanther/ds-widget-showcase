import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { hasProject } from "../project-registry.mjs";

export function validateCompositionWorkspace(
    workspace,
    workspaceIndex,
    context,
) {
    const errors = [];
    const prefix = `workspaces[${workspaceIndex}]`;
    if (!isRecord(workspace)) {
        errors.push(`${prefix} must be an object.`);
        return { errors, widgetTypes: [] };
    }
    const workspaceKey = workspace["key"];
    if (!isNonEmptyString(workspaceKey)) {
        errors.push(`${prefix}.key must be a non-empty string.`);
    } else if (
        context.app &&
        !context.app.workspaces.some((item) => item.key === workspaceKey)
    ) {
        errors.push(
            `${prefix}.key "${workspaceKey}" is not a workspace of app "${context.appId}".`,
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
            errors.push(`${prefix}.widgetTypes must not contain duplicates.`);
        }
        for (const widgetType of widgetTypes) {
            const widget = context.catalogueByType.get(widgetType);
            if (context.catalogue && !widget) {
                errors.push(
                    `${prefix}.widgetTypes references unknown widget type "${widgetType}".`,
                );
            } else if (
                widget &&
                widget.projectId &&
                context.registry &&
                !hasProject(context.registry, widget.projectId)
            ) {
                errors.push(
                    `${prefix}.widgetTypes references widget type "${widgetType}" from unregistered project "${widget.projectId}".`,
                );
            }
        }
    }
    return { errors, widgetTypes: workspaceWidgetTypes };
}
