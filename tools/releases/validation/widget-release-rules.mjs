import {
    isNonEmptyString,
    isPositiveInteger,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { isApprovedRemoteOrigin } from "../records/host-profile.mjs";
import {
    CONTAINER_PATTERN,
    DIGEST_PATTERN,
    ICON_TONES,
    KEBAB_CASE,
} from "./release-constants.mjs";
import { isValidVersion } from "../records/semver.mjs";
import {
    isStringArray,
    validateCapabilities,
    validateHostCompatibility,
} from "./widget-compatibility-rules.mjs";
import { validateInventoryAlignment } from "./widget-inventory-rules.mjs";

function validateFrameConfig(frame) {
    const errors = [];
    if (!isRecord(frame)) {
        return [
            "frame must be an object with boolean hideHeader and transparentBackground fields.",
        ];
    }
    for (const key of Object.keys(frame)) {
        if (key !== "hideHeader" && key !== "transparentBackground") {
            errors.push(`frame.${key} is not a supported frame field.`);
        }
    }
    if (typeof frame["hideHeader"] !== "boolean") {
        errors.push("frame.hideHeader must be a boolean.");
    }
    if (typeof frame["transparentBackground"] !== "boolean") {
        errors.push("frame.transparentBackground must be a boolean.");
    }
    return errors;
}

function validateRemoteEntry(entry, hostProfile) {
    const errors = [];
    let parsed;
    try {
        parsed = new URL(entry["remoteEntry"]);
    } catch {
        return ["remoteEntry must be an absolute URL."];
    }
    if (!isApprovedRemoteOrigin(entry["remoteEntry"], hostProfile)) {
        errors.push(
            `remoteEntry origin "${parsed.origin}" is not in the approved remote origins.`,
        );
    }
    if (parsed.search || parsed.hash) {
        errors.push(
            "remoteEntry must not contain query parameters or fragments.",
        );
    }
    const expectedPath = `/releases/widgets/${entry["projectId"]}/${entry["widgetType"]}/${entry["version"]}/remoteEntry.js`;
    if (parsed.pathname !== expectedPath) {
        errors.push(
            `remoteEntry path must be "${expectedPath}" for an immutable release asset.`,
        );
    }
    return errors;
}

export function validateWidgetReleaseEntry(
    entry,
    {
        descriptorProjectId,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    } = {},
) {
    if (!isRecord(entry)) {
        return ["Widget release entry must be a JSON object."];
    }
    const errors = [];
    const label =
        isNonEmptyString(entry["widgetType"]) &&
        isNonEmptyString(entry["version"])
            ? `${entry["widgetType"]}@${entry["version"]}`
            : "widget entry";
    const prefixed = (message) => `${label}: ${message}`;
    const widgetType = entry["widgetType"];
    const container = entry["container"];
    const projectId = entry["projectId"];
    const version = entry["version"];
    if (!isNonEmptyString(widgetType) || !KEBAB_CASE.test(widgetType)) {
        errors.push(prefixed("widgetType must be a kebab-case string."));
    }
    if (!isNonEmptyString(container) || !CONTAINER_PATTERN.test(container)) {
        errors.push(prefixed("container must be a federation container name."));
    }
    if (!isNonEmptyString(projectId) || !KEBAB_CASE.test(projectId)) {
        errors.push(prefixed("projectId must be a kebab-case string."));
    } else if (descriptorProjectId && projectId !== descriptorProjectId) {
        errors.push(
            prefixed(
                `projectId must match the release descriptor projectId "${descriptorProjectId}".`,
            ),
        );
    }
    if (!isValidVersion(version)) {
        errors.push(prefixed("version must be a semver version."));
    }
    if (
        !isNonEmptyString(entry["remoteEntry"]) ||
        !entry["remoteEntry"].startsWith("http")
    ) {
        errors.push(prefixed("remoteEntry must be an absolute HTTP URL."));
    } else if (
        hostProfile &&
        isNonEmptyString(projectId) &&
        isNonEmptyString(widgetType) &&
        isValidVersion(version)
    ) {
        errors.push(...validateRemoteEntry(entry, hostProfile).map(prefixed));
    }
    if (
        !isNonEmptyString(entry["digest"]) ||
        !DIGEST_PATTERN.test(entry["digest"])
    ) {
        errors.push(prefixed("digest must use the sha256:<hex> format."));
    }
    if (!isNonEmptyString(entry["name"])) {
        errors.push(prefixed("name must be a non-empty string."));
    }
    if (typeof entry["description"] !== "string") {
        errors.push(prefixed("description must be a string."));
    }
    if (!isNonEmptyString(entry["category"])) {
        errors.push(prefixed("category must be a non-empty string."));
    }
    if (!isStringArray(entry["tags"])) {
        errors.push(prefixed("tags must be an array of non-empty strings."));
    }
    if (!isNonEmptyString(entry["icon"])) {
        errors.push(prefixed("icon must be a non-empty string."));
    }
    if (!ICON_TONES.has(entry["iconTone"])) {
        errors.push(prefixed("iconTone is invalid."));
    }
    if (!isPositiveInteger(entry["defaultCols"])) {
        errors.push(prefixed("defaultCols must be a positive integer."));
    }
    if (!isPositiveInteger(entry["defaultRows"])) {
        errors.push(prefixed("defaultRows must be a positive integer."));
    }
    errors.push(...validateCapabilities(entry).map(prefixed));
    errors.push(...validateHostCompatibility(entry, hostProfile).map(prefixed));
    if (!isPositiveInteger(entry["stateSchemaVersion"])) {
        errors.push(prefixed("stateSchemaVersion must be a positive integer."));
    }
    errors.push(...validateFrameConfig(entry["frame"]).map(prefixed));
    errors.push(
        ...validateInventoryAlignment(entry, {
            projectId,
            widgetType,
            container,
            registry,
            inventory,
        }).map(prefixed),
    );
    void workspaceRoot;
    return errors;
}
