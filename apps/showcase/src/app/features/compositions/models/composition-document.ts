function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function workflowIdFromExportDocument(
    document: unknown,
): string | undefined {
    if (!isRecord(document)) {
        return undefined;
    }
    const definition = document["definition"];
    if (isRecord(definition) && typeof definition["workflowId"] === "string") {
        return definition["workflowId"];
    }
    return typeof document["workflowId"] === "string"
        ? document["workflowId"]
        : undefined;
}
