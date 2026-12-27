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
    };
}
