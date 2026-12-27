import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { validateCompositionLinks } from "./composition-link-validation.mjs";
import { validateCompositionPlacements } from "./composition-placement-validation.mjs";
import { validateCompositionWorkspace } from "./composition-workspace-validation.mjs";
import { hasProject } from "../project-registry.mjs";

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
    const context = {
        app,
        appId,
        catalogue,
        catalogueByType,
        registry,
    };
    const placementIds = new Set();
    workspaces.forEach((workspace, workspaceIndex) => {
        const workspaceResult = validateCompositionWorkspace(
            workspace,
            workspaceIndex,
            context,
        );
        errors.push(...workspaceResult.errors);
        if (!isRecord(workspace)) {
            return;
        }
        errors.push(
            ...validateCompositionPlacements(
                workspace,
                workspaceIndex,
                workspaceResult.widgetTypes,
                context,
                placementIds,
            ),
        );
        errors.push(
            ...validateCompositionLinks(
                workspace,
                workspaceIndex,
                workspaceResult.widgetTypes,
                context,
            ),
        );
    });
    return errors;
}
