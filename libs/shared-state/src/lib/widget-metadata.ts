import type { DsCardIconTone } from "@design-system/ui";

/**
 * Catalog metadata published by each widget remote through its `./Metadata` expose.
 * The host uses it to index and add widgets without importing widget projects.
 */
export interface WidgetMetadata {
    readonly type: string;
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly defaultCols: number;
    readonly defaultRows: number;
    /** Versioned interop message wire values this widget publishes. */
    readonly publishes?: readonly string[];
    /** Versioned interop message wire values this widget subscribes to. */
    readonly subscribes?: readonly string[];
}

const WIDGET_ICON_TONES: ReadonlySet<string> = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isPositiveInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isOptionalStringArray(value: unknown): value is readonly string[] {
    return (
        value === undefined ||
        (Array.isArray(value) && value.every(isNonEmptyString))
    );
}

export function isWidgetMetadata(value: unknown): value is WidgetMetadata {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const candidate = value as Record<string, unknown>;
    return (
        isNonEmptyString(candidate["type"]) &&
        isNonEmptyString(candidate["name"]) &&
        isNonEmptyString(candidate["description"]) &&
        isNonEmptyString(candidate["category"]) &&
        Array.isArray(candidate["tags"]) &&
        candidate["tags"].every(isNonEmptyString) &&
        isNonEmptyString(candidate["icon"]) &&
        typeof candidate["iconTone"] === "string" &&
        WIDGET_ICON_TONES.has(candidate["iconTone"]) &&
        isPositiveInteger(candidate["defaultCols"]) &&
        isPositiveInteger(candidate["defaultRows"]) &&
        isOptionalStringArray(candidate["publishes"]) &&
        isOptionalStringArray(candidate["subscribes"])
    );
}
