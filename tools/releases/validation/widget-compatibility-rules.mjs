import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { isValidRange, satisfyVersion } from "../records/semver.mjs";

export function isStringArray(value) {
    return Array.isArray(value) && value.every(isNonEmptyString);
}

function validateRequiredSingletons(requiredSingletons, hostProfile) {
    const errors = [];
    if (
        !isRecord(requiredSingletons) ||
        Object.keys(requiredSingletons).length === 0
    ) {
        return [
            "requiredSingletons must map shared runtime packages to semver ranges.",
        ];
    }
    const hostSingletons = hostProfile.singletons ?? {};
    for (const [packageName, range] of Object.entries(requiredSingletons)) {
        if (!isNonEmptyString(packageName) || !isValidRange(range)) {
            errors.push(
                `requiredSingletons.${packageName} must declare a valid semver range.`,
            );
            continue;
        }
        const hostVersion = hostSingletons[packageName];
        if (!isNonEmptyString(hostVersion)) {
            errors.push(
                `requiredSingletons.${packageName} is not provided by the host runtime profile.`,
            );
            continue;
        }
        try {
            if (!satisfyVersion(hostVersion, range)) {
                errors.push(
                    `requiredSingletons.${packageName} requires "${range}", but the host provides "${hostVersion}".`,
                );
            }
        } catch (error) {
            errors.push(
                `requiredSingletons.${packageName} has an invalid range: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    return errors;
}

export function validateCapabilities(entry) {
    const errors = [];
    if (!isStringArray(entry["publishes"])) {
        errors.push("publishes must be an array of message wire values.");
    }
    if (!isStringArray(entry["subscribes"])) {
        errors.push("subscribes must be an array of message wire values.");
    }
    return errors;
}

export function validateHostCompatibility(entry, hostProfile) {
    const errors = [];
    if (!isValidRange(entry["hostContractRange"])) {
        errors.push("hostContractRange must declare a valid semver range.");
    } else if (hostProfile) {
        try {
            if (
                !satisfyVersion(
                    hostProfile.hostContractVersion,
                    entry["hostContractRange"],
                )
            ) {
                errors.push(
                    `hostContractRange "${entry["hostContractRange"]}" does not support host contract "${hostProfile.hostContractVersion}".`,
                );
            }
        } catch (error) {
            errors.push(
                `hostContractRange is invalid: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    if (hostProfile) {
        errors.push(
            ...validateRequiredSingletons(
                entry["requiredSingletons"],
                hostProfile,
            ),
        );
    } else if (
        !isRecord(entry["requiredSingletons"]) ||
        Object.keys(entry["requiredSingletons"]).length === 0
    ) {
        errors.push(
            "requiredSingletons must map shared runtime packages to semver ranges.",
        );
    }
    return errors;
}
