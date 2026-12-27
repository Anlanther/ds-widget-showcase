export function toWidgetMetadata(entry) {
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
        frame: {
            hideHeader: entry.frame.hideHeader,
            transparentBackground: entry.frame.transparentBackground,
        },
    };
}
