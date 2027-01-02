import type { DsCardIconTone } from "@design-system/ui";

type WidgetFeatureAction = "create" | "read" | "update" | "delete";

const WIDGET_FEATURE_ACTION_VALUES: ReadonlySet<string> = new Set([
    "create",
    "read",
    "update",
    "delete",
]);

/** Host widget contract version implemented by the showcase host. */
export const WIDGET_HOST_CONTRACT_VERSION = "2.2.0";

/** One admin-controlled feature declared by a widget's metadata. */
export interface WidgetFeatureDefinition {
    readonly key: string;
    readonly label: string;
    readonly description?: string;
    readonly actions?: readonly WidgetFeatureAction[];
}

/** Frame presentation configuration declared by widget metadata or a placement. */
export interface WidgetFrameConfig {
    readonly hideHeader?: boolean;
    readonly transparentBackground?: boolean;
}

/** Global frame defaults used when neither a placement nor metadata sets a value. */
export const DEFAULT_WIDGET_FRAME_CONFIG: Required<WidgetFrameConfig> = {
    hideHeader: false,
    transparentBackground: false,
};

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
    /** Semver range of host contract versions this widget supports. */
    readonly hostContractRange?: string;
    /** Shared runtime singleton packages and the semver ranges they require. */
    readonly requiredSingletons?: Readonly<Record<string, string>>;
    /** Schema version of persisted widget state written by this widget. */
    readonly stateSchemaVersion?: number;
    /** Admin-controlled features this widget supports. */
    readonly features?: readonly WidgetFeatureDefinition[];
    /** Default frame presentation for placements of this widget type. */
    readonly frame?: WidgetFrameConfig;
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

function isOptionalSingletonRecord(
    value: unknown,
): value is Readonly<Record<string, string>> {
    if (value === undefined) {
        return true;
    }
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    return Object.entries(value).every(
        ([name, range]) => isNonEmptyString(name) && isNonEmptyString(range),
    );
}

const WIDGET_FRAME_CONFIG_KEYS: ReadonlySet<string> = new Set([
    "hideHeader",
    "transparentBackground",
]);

function isOptionalWidgetFeatureDefinition(
    value: unknown,
): value is WidgetFeatureDefinition {
    if (value === undefined) {
        return true;
    }
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const candidate = value as Record<string, unknown>;
    if (
        !isNonEmptyString(candidate["key"]) ||
        !isNonEmptyString(candidate["label"]) ||
        (candidate["description"] !== undefined &&
            typeof candidate["description"] !== "string")
    ) {
        return false;
    }
    const actions = candidate["actions"];
    return (
        actions === undefined ||
        (Array.isArray(actions) &&
            actions.every(
                (action) =>
                    typeof action === "string" &&
                    WIDGET_FEATURE_ACTION_VALUES.has(action),
            ))
    );
}

function isOptionalWidgetFeatures(
    value: unknown,
): value is readonly WidgetFeatureDefinition[] {
    return (
        value === undefined ||
        (Array.isArray(value) && value.every(isOptionalWidgetFeatureDefinition))
    );
}

function isOptionalWidgetFrameConfig(
    value: unknown,
): value is WidgetFrameConfig {
    if (value === undefined) {
        return true;
    }
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    return Object.entries(value).every(
        ([key, flag]) =>
            WIDGET_FRAME_CONFIG_KEYS.has(key) && typeof flag === "boolean",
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
        isOptionalStringArray(candidate["subscribes"]) &&
        (candidate["hostContractRange"] === undefined ||
            isNonEmptyString(candidate["hostContractRange"])) &&
        isOptionalSingletonRecord(candidate["requiredSingletons"]) &&
        (candidate["stateSchemaVersion"] === undefined ||
            isPositiveInteger(candidate["stateSchemaVersion"])) &&
        isOptionalWidgetFeatures(candidate["features"]) &&
        isOptionalWidgetFrameConfig(candidate["frame"])
    );
}
