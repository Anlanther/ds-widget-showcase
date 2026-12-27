import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { loadWidgetGroupingMap } from "../../projects/widgets/widget-grouping.mjs";
import { satisfyVersion } from "./semver.mjs";

function toWidgetMetadata(entry) {
    return {
        type: entry.widgetType,
        name: entry.name,
        description: entry.description,
        category: entry.category,
        tags: [...(entry.tags ?? [])],
        icon: entry.icon,
        iconTone: entry.iconTone,
        defaultCols: entry.defaultCols,
        defaultRows: entry.defaultRows,
        publishes: [...(entry.publishes ?? [])],
        subscribes: [...(entry.subscribes ?? [])],
        hostContractRange: entry.hostContractRange,
        requiredSingletons: { ...(entry.requiredSingletons ?? {}) },
        stateSchemaVersion: entry.stateSchemaVersion,
    };
}

function compatibilityErrors(entry, hostProfile, label) {
    const errors = [];
    if (!hostProfile) {
        return errors;
    }
    try {
        if (
            !satisfyVersion(
                hostProfile.hostContractVersion,
                entry.hostContractRange,
            )
        ) {
            errors.push(
                `${label}: host contract "${hostProfile.hostContractVersion}" does not satisfy "${entry.hostContractRange}".`,
            );
        }
    } catch (error) {
        errors.push(
            `${label}: hostContractRange is invalid: ${error instanceof Error ? error.message : String(error)}`,
        );
    }
    const hostSingletons = hostProfile.singletons ?? {};
    for (const [packageName, range] of Object.entries(
        entry.requiredSingletons ?? {},
    )) {
        const hostVersion = hostSingletons[packageName];
        if (!isNonEmptyString(hostVersion)) {
            errors.push(
                `${label}: required singleton "${packageName}" is not provided by the host runtime profile.`,
            );
            continue;
        }
        try {
            if (!satisfyVersion(hostVersion, range)) {
                errors.push(
                    `${label}: required singleton "${packageName}" range "${range}" is incompatible with host version "${hostVersion}".`,
                );
            }
        } catch (error) {
            errors.push(
                `${label}: required singleton "${packageName}" has an invalid range: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    return errors;
}

function disabledEntryFor(disabledEntries, environment, widgetType) {
    return (disabledEntries ?? []).find(
        (entry) =>
            entry["environment"] === environment &&
            entry["widgetType"] === widgetType,
    );
}

export function buildCatalogueSnapshot({
    environment,
    releaseDescriptors,
    pointers,
    disabledEntries = [],
    hostProfile,
    revision = 1,
    generatedAt,
    widgetGrouping,
}) {
    const errors = [];
    const entries = [];
    const grouping = widgetGrouping ?? loadWidgetGroupingMap();
    const seenWidgetTypes = new Map();
    const seenContainers = new Map();
    const descriptors = releaseDescriptors ?? [];
    for (const pointer of pointers ?? []) {
        const projectId = pointer["projectId"];
        const releaseId = pointer["releaseId"];
        const descriptor = descriptors.find(
            (candidate) =>
                candidate.projectId === projectId &&
                candidate.releaseId === releaseId,
        );
        if (!descriptor) {
            errors.push(
                `Project "${projectId}" points at missing release "${releaseId}" in environment "${environment}".`,
            );
            continue;
        }
        for (const widget of descriptor.widgets ?? []) {
            const widgetType = widget.widgetType;
            const container = widget.container;
            const label = `${projectId}/${widgetType}@${widget.version}`;
            if (seenWidgetTypes.has(widgetType)) {
                errors.push(
                    `Duplicate widget type "${widgetType}" in "${environment}" from projects "${seenWidgetTypes.get(widgetType)}" and "${projectId}".`,
                );
                continue;
            }
            if (seenContainers.has(container)) {
                errors.push(
                    `Duplicate container "${container}" in "${environment}" from projects "${seenContainers.get(container)}" and "${projectId}".`,
                );
                continue;
            }
            seenWidgetTypes.set(widgetType, projectId);
            seenContainers.set(container, projectId);
            const disabled = disabledEntryFor(
                disabledEntries,
                environment,
                widgetType,
            );
            const group = grouping.get(widgetType);
            const catalogueEntry = {
                widgetType,
                container,
                projectId,
                releaseId,
                version: widget.version,
                remoteEntry: widget.remoteEntry,
                digest: widget.digest,
                metadata: toWidgetMetadata(widget),
                disabled: Boolean(disabled),
                ...(group
                    ? {
                          domainId: group.domainId,
                          widgetGroupId: group.widgetGroupId,
                          widgetGroupName: group.widgetGroupName,
                      }
                    : {}),
            };
            if (disabled) {
                if (isNonEmptyString(disabled["reason"])) {
                    catalogueEntry.disabledReason = disabled["reason"];
                }
                if (isNonEmptyString(disabled["disabledAt"])) {
                    catalogueEntry.disabledAt = disabled["disabledAt"];
                }
                if (isNonEmptyString(disabled["disabledBy"])) {
                    catalogueEntry.disabledBy = disabled["disabledBy"];
                }
            }
            errors.push(...compatibilityErrors(widget, hostProfile, label));
            entries.push(catalogueEntry);
        }
    }
    entries.sort(
        (first, second) =>
            first.metadata.category.localeCompare(second.metadata.category) ||
            first.metadata.name.localeCompare(second.metadata.name) ||
            first.widgetType.localeCompare(second.widgetType),
    );
    return {
        snapshot: {
            environment,
            catalogueRevision: revision,
            generatedAt: generatedAt ?? null,
            entries,
        },
        errors,
    };
}

function combineDecision(levels) {
    if (levels.includes("hidden")) {
        return "hidden";
    }
    if (levels.includes("locked")) {
        return "locked";
    }
    return "visible";
}

function decisionLevel(access, id) {
    const decision = isRecord(access) ? access[id] : undefined;
    return isRecord(decision) && typeof decision["level"] === "string"
        ? decision["level"]
        : "visible";
}

function widgetVisibilityForSession(session, apps, widgetType) {
    const decisions = [];
    for (const app of apps ?? []) {
        for (const workspace of app.workspaces ?? []) {
            if (!(workspace.widgetTypes ?? []).includes(widgetType)) {
                continue;
            }
            const workspaceId = `app:${app.id}:${workspace.key}`;
            const appLevel = decisionLevel(session.access?.apps, app.id);
            const workspaceLevel = decisionLevel(
                session.access?.workspaces,
                workspaceId,
            );
            const widgetDecisions = isRecord(session.access?.widgets)
                ? session.access.widgets[workspaceId]
                : undefined;
            const widgetLevel = decisionLevel(widgetDecisions, widgetType);
            decisions.push(
                combineDecision([appLevel, workspaceLevel, widgetLevel]),
            );
        }
    }
    if (decisions.length === 0) {
        return "visible";
    }
    return combineDecision(decisions);
}

export function filterCatalogueForSession(snapshot, { apps, session }) {
    if (!isRecord(snapshot) || !Array.isArray(snapshot["entries"])) {
        return snapshot;
    }
    const entries = snapshot["entries"].filter(
        (entry) =>
            widgetVisibilityForSession(session, apps, entry["widgetType"]) !==
            "hidden",
    );
    return { ...snapshot, entries };
}

export function widgetEntriesForRelease(descriptor) {
    return (descriptor?.widgets ?? []).map((entry) => ({
        widgetType: entry.widgetType,
        container: entry.container,
        projectId: entry.projectId,
        version: entry.version,
    }));
}
