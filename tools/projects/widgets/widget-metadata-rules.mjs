const literalRules = [
    {
        fields: ["name", "description", "category", "icon", "iconTone"],
        error: "name, description, category, icon, and iconTone must be string literals.",
    },
    {
        fields: ["defaultCols", "defaultRows"],
        error: "defaultCols and defaultRows must be numeric literals.",
    },
    {
        fields: [
            "tags",
            "publishes",
            "subscribes",
            "hostContractRange",
            "requiredSingletons",
            "stateSchemaVersion",
        ],
        error: "tags, publishes, subscribes, hostContractRange, requiredSingletons, and stateSchemaVersion must use literal values when present.",
    },
    {
        fields: ["frame"],
        error: "frame must be an object of boolean hideHeader and transparentBackground literals when present.",
    },
];

export function validateMetadataLiterals(metadata) {
    for (const rule of literalRules) {
        if (rule.fields.some((field) => metadata[field] === null)) {
            return rule.error;
        }
    }
    return undefined;
}

export function applyMetadataDefaults(metadata) {
    return {
        ...metadata,
        tags: metadata.tags ?? [],
        publishes: metadata.publishes ?? [],
        subscribes: metadata.subscribes ?? [],
        hostContractRange: metadata.hostContractRange ?? "^1.0.0",
        requiredSingletons: metadata.requiredSingletons ?? {},
        stateSchemaVersion: metadata.stateSchemaVersion ?? 1,
        frame: {
            hideHeader: metadata.frame?.hideHeader ?? false,
            transparentBackground:
                metadata.frame?.transparentBackground ?? false,
        },
    };
}

export function isWidgetFrameConfig(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const keys = Object.keys(value);
    return (
        keys.every(
            (key) =>
                (key === "hideHeader" || key === "transparentBackground") &&
                typeof value[key] === "boolean",
        ) &&
        typeof value.hideHeader === "boolean" &&
        typeof value.transparentBackground === "boolean"
    );
}
