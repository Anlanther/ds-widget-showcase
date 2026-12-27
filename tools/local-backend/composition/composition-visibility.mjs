import { isRecord } from "../../shared/validation/validation.mjs";
import { appWorkspaceId } from "../catalog.mjs";

function appHidden(session, appId) {
    const decision = session.access?.apps?.[appId];
    return isRecord(decision) && decision["level"] === "hidden";
}

function workspaceHidden(session, appId, workspaceKey) {
    const decision =
        session.access?.workspaces?.[appWorkspaceId(appId, workspaceKey)];
    return isRecord(decision) && decision["level"] === "hidden";
}

export function visibleCompositionDefinition(session, definition) {
    if (appHidden(session, definition.appId)) {
        return undefined;
    }
    const workspaces = definition.workspaces.filter(
        (workspace) =>
            !workspaceHidden(session, definition.appId, workspace["key"]),
    );
    return workspaces.length === definition.workspaces.length
        ? definition
        : { ...definition, workspaces };
}

export function visibleCompositionDefinitions(session, definitions) {
    return definitions
        .map((definition) =>
            visibleCompositionDefinition(session, definition),
        )
        .filter(Boolean);
}
