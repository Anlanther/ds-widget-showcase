import {
    isNonEmptyString,
    isRecord,
} from "../projects/validation-primitives.mjs";

export const WIDGET_USAGE_EVENTS = ["render", "load-failure"];

function usageKey(environment, widgetType) {
    return `${environment}:${widgetType}`;
}

export function ensureWidgetUsageState(state) {
    if (
        !isRecord(state.widgetUsage) ||
        state.widgetUsage["seeded"] !== true ||
        !isRecord(state.widgetUsage["entries"])
    ) {
        state.widgetUsage = { seeded: true, entries: {} };
    }
    return state.widgetUsage;
}

export function normalizeWidgetUsageState(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !isRecord(value["entries"])
    ) {
        return { record: { seeded: true, entries: {} }, changed: true };
    }
    const entries = {};
    let changed = false;
    for (const [key, raw] of Object.entries(value["entries"])) {
        if (
            !isRecord(raw) ||
            !isNonEmptyString(raw["environment"]) ||
            !isNonEmptyString(raw["widgetType"]) ||
            !Number.isInteger(raw["renders"]) ||
            raw["renders"] < 0 ||
            !Number.isInteger(raw["loadFailures"]) ||
            raw["loadFailures"] < 0
        ) {
            changed = true;
            continue;
        }
        const activeUserIds = Array.isArray(raw["activeUserIds"])
            ? raw["activeUserIds"].filter(isNonEmptyString)
            : [];
        entries[usageKey(raw["environment"], raw["widgetType"])] = {
            environment: raw["environment"],
            widgetType: raw["widgetType"],
            renders: raw["renders"],
            loadFailures: raw["loadFailures"],
            activeUserIds: [...new Set(activeUserIds)].sort(),
            ...(isNonEmptyString(raw["lastUsedAt"])
                ? { lastUsedAt: raw["lastUsedAt"] }
                : {}),
        };
    }
    return { record: { seeded: true, entries }, changed };
}

export function resetWidgetUsageState(state) {
    state.widgetUsage = { seeded: true, entries: {} };
    return state;
}

function publicUsage(record) {
    return {
        renders: record?.renders ?? 0,
        activeUsers: record?.activeUserIds?.length ?? 0,
        loadFailures: record?.loadFailures ?? 0,
        lastUsedAt: record?.lastUsedAt ?? null,
    };
}

export function widgetUsageRecord(state, environment, widgetType) {
    const entries = ensureWidgetUsageState(state).entries;
    return entries[usageKey(environment, widgetType)];
}

export function recordWidgetUsage({
    state,
    environment,
    widgetType,
    event,
    userId,
    nowIso,
    knownWidgetTypes,
}) {
    if (!isNonEmptyString(environment)) {
        return {
            ok: false,
            status: 400,
            error: "Usage environment is required.",
        };
    }
    if (!isNonEmptyString(widgetType)) {
        return { ok: false, status: 400, error: "Widget type is required." };
    }
    if (!knownWidgetTypes.has(widgetType)) {
        return {
            ok: false,
            status: 404,
            error: `Unknown widget type "${widgetType}".`,
        };
    }
    if (!WIDGET_USAGE_EVENTS.includes(event)) {
        return {
            ok: false,
            status: 400,
            error: `Usage event must be one of ${WIDGET_USAGE_EVENTS.join(", ")}.`,
        };
    }
    const entries = ensureWidgetUsageState(state).entries;
    const key = usageKey(environment, widgetType);
    const record =
        entries[key] ??
        (entries[key] = {
            environment,
            widgetType,
            renders: 0,
            loadFailures: 0,
            activeUserIds: [],
        });
    if (event === "render") {
        record.renders += 1;
        if (
            isNonEmptyString(userId) &&
            !record.activeUserIds.includes(userId)
        ) {
            record.activeUserIds = [...record.activeUserIds, userId].sort();
        }
        record.lastUsedAt = nowIso;
    } else {
        record.loadFailures += 1;
    }
    return { ok: true, usage: publicUsage(record) };
}

function findCatalogueEntry(state, environment, widgetType) {
    const snapshot = state.catalogues?.snapshots?.[environment];
    return snapshot?.entries?.find((entry) => entry.widgetType === widgetType);
}

function compositionReferences(state, widgetType) {
    const definitions = state.compositions?.definitions ?? [];
    const publishedEnvironments =
        state.compositionPublications?.environments ?? {};
    const references = [];
    let placementCount = 0;
    for (const definition of definitions) {
        let placements = 0;
        for (const workspace of definition.workspaces ?? []) {
            for (const placement of workspace.placements ?? []) {
                if (placement.widgetType === widgetType) {
                    placements += 1;
                }
            }
        }
        if (placements === 0) {
            continue;
        }
        placementCount += placements;
        const environments = [];
        for (const [environment, record] of Object.entries(
            publishedEnvironments,
        )) {
            if (
                record?.publications?.some(
                    (publication) =>
                        publication.workflowId === definition.workflowId,
                )
            ) {
                environments.push(environment);
            }
        }
        references.push({
            workflowId: definition.workflowId,
            placements,
            publishedEnvironments: environments.sort(),
        });
    }
    references.sort((first, second) =>
        first.workflowId.localeCompare(second.workflowId),
    );
    return { references, placementCount };
}

function savedPlacements(state, widgetType) {
    let placements = 0;
    let users = 0;
    for (const userState of Object.values(state.users ?? {})) {
        if (!isRecord(userState) || !isRecord(userState["workspaceWidgets"])) {
            continue;
        }
        let userPlacements = 0;
        for (const widgets of Object.values(userState["workspaceWidgets"])) {
            if (!Array.isArray(widgets)) {
                continue;
            }
            for (const widget of widgets) {
                if (isRecord(widget) && widget["type"] === widgetType) {
                    userPlacements += 1;
                }
            }
        }
        if (userPlacements > 0) {
            placements += userPlacements;
            users += 1;
        }
    }
    return { placements, users };
}

function retirementBlockers({
    lifecycle,
    catalogueEntry,
    compositions,
    saved,
    usage,
}) {
    const blockers = [];
    if (lifecycle.status !== "deprecated" && lifecycle.status !== "retired") {
        blockers.push("Lifecycle status is still active or experimental.");
    }
    if (catalogueEntry) {
        blockers.push(
            `An active release is still published in the selected environment (${catalogueEntry.version}).`,
        );
    }
    if (compositions.placementCount > 0) {
        blockers.push(
            `${compositions.placementCount} composition placement${compositions.placementCount === 1 ? "" : "s"} still reference the widget.`,
        );
    }
    if (saved.placements > 0) {
        blockers.push(
            `${saved.placements} saved user placement${saved.placements === 1 ? "" : "s"} still use the widget.`,
        );
    }
    if (usage.activeUsers > 0) {
        blockers.push(
            `${usage.activeUsers} active user${usage.activeUsers === 1 ? "" : "s"} recorded in the selected environment.`,
        );
    }
    return blockers;
}

export function buildWidgetLifecycleReport({
    state,
    environment,
    generatedAt,
    inventory,
    lifecycleRegistry,
    projectRegistry,
    domainGroups,
}) {
    const widgets = inventory.widgets
        .map((widget) => {
            const metadata = widget.metadata;
            const lifecycleRecord = lifecycleRegistry.get(metadata.type);
            if (!lifecycleRecord) {
                return null;
            }
            const lifecycle = lifecycleRecord.lifecycle;
            const project = projectRegistry.get(widget.projectId);
            const catalogueEntry = findCatalogueEntry(
                state,
                environment,
                metadata.type,
            );
            const compositions = compositionReferences(state, metadata.type);
            const saved = savedPlacements(state, metadata.type);
            const usage = publicUsage(
                widgetUsageRecord(state, environment, metadata.type),
            );
            return {
                widgetType: metadata.type,
                name: metadata.name,
                description: metadata.description,
                category: metadata.category,
                tags: [...metadata.tags],
                capabilities: {
                    publishes: [...(metadata.publishes ?? [])],
                    subscribes: [...(metadata.subscribes ?? [])],
                    stateSchemaVersion: metadata.stateSchemaVersion ?? null,
                },
                projectId: widget.projectId,
                domainId: widget.domainId,
                widgetGroupId: widget.widgetGroupDirectory,
                directory: widget.directory,
                lifecycle: {
                    status: lifecycle.status,
                    since: lifecycle.since ?? null,
                    reviewBy: lifecycle.reviewBy ?? null,
                    disposition: lifecycle.disposition ?? null,
                    notes: lifecycle.notes ?? null,
                },
                ownership: {
                    maintainers: [...(project?.maintainers ?? [])],
                    reviewers: [...(project?.reviewers ?? [])],
                    supportedEnvironments: [
                        ...(project?.supportedEnvironments ?? []),
                    ],
                    supportRunbook: project?.supportRunbook ?? null,
                },
                release: catalogueEntry
                    ? {
                          releaseId: catalogueEntry.releaseId,
                          version: catalogueEntry.version,
                          available: !catalogueEntry.disabled,
                          disabled: Boolean(catalogueEntry.disabled),
                          disabledReason: catalogueEntry.disabledReason ?? null,
                      }
                    : null,
                compositions: {
                    placementCount: compositions.placementCount,
                    workflows: compositions.references,
                },
                saved,
                usage,
                retirementBlockers: retirementBlockers({
                    lifecycle,
                    catalogueEntry,
                    compositions,
                    saved,
                    usage,
                }),
            };
        })
        .filter(Boolean)
        .sort(
            (first, second) =>
                first.domainId.localeCompare(second.domainId) ||
                first.widgetGroupId.localeCompare(second.widgetGroupId) ||
                first.name.localeCompare(second.name),
        );

    const summary = {
        total: widgets.length,
        active: widgets.filter((widget) => widget.lifecycle.status === "active")
            .length,
        experimental: widgets.filter(
            (widget) => widget.lifecycle.status === "experimental",
        ).length,
        deprecated: widgets.filter(
            (widget) => widget.lifecycle.status === "deprecated",
        ).length,
        retired: widgets.filter(
            (widget) => widget.lifecycle.status === "retired",
        ).length,
        available: widgets.filter((widget) => widget.release?.available).length,
        unreleased: widgets.filter((widget) => !widget.release).length,
        withUsage: widgets.filter((widget) => widget.usage.renders > 0).length,
        savedPlacements: widgets.reduce(
            (total, widget) => total + widget.saved.placements,
            0,
        ),
    };

    return {
        schemaVersion: 1,
        generatedAt,
        environment,
        groups: Object.fromEntries(
            Array.from(domainGroups.entries()).map(([domainId, groups]) => [
                domainId,
                Array.from(groups.values()).sort((first, second) =>
                    first.id.localeCompare(second.id),
                ),
            ]),
        ),
        summary,
        widgets,
    };
}
