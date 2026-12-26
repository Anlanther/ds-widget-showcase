import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    isNonEmptyString,
    isRecord,
} from "../projects/validation-primitives.mjs";
import { isValidVersion } from "./semver.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const SHARED_WIDGET_CONTRACT_FILE =
    "libs/shared-state/src/lib/widget-metadata.ts";
const HOST_CONTRACT_VERSION_PATTERN =
    /export const WIDGET_HOST_CONTRACT_VERSION\s*=\s*"([^"]+)"/;

function normalizeOrigin(value) {
    if (typeof value !== "string") {
        return undefined;
    }
    try {
        const url = new URL(value);
        if (url.origin !== value.replace(/\/+$/, "")) {
            return undefined;
        }
        return url.origin;
    } catch {
        return undefined;
    }
}

export function validateHostProfile(profile) {
    const errors = [];
    if (!isRecord(profile)) {
        return ["Host runtime profile must be a JSON object."];
    }
    if (profile["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    if (!isValidVersion(profile["hostContractVersion"])) {
        errors.push("hostContractVersion must be a semver version.");
    }
    const singletons = profile["singletons"];
    if (!isRecord(singletons) || Object.keys(singletons).length === 0) {
        errors.push(
            "singletons must map shared runtime packages to installed semver versions.",
        );
    } else {
        for (const [name, version] of Object.entries(singletons)) {
            if (!isNonEmptyString(name) || !isValidVersion(version)) {
                errors.push(`singletons.${name} must be a semver version.`);
            }
        }
    }
    const approvedRemoteOrigins = profile["approvedRemoteOrigins"];
    if (
        !Array.isArray(approvedRemoteOrigins) ||
        approvedRemoteOrigins.length === 0
    ) {
        errors.push(
            "approvedRemoteOrigins must be a non-empty array of origins.",
        );
    } else {
        for (const origin of approvedRemoteOrigins) {
            if (!normalizeOrigin(origin)) {
                errors.push(
                    `approvedRemoteOrigins entry "${origin}" must be an origin such as http://localhost:4300.`,
                );
            }
        }
    }
    return errors;
}

export function readHostProfile(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const profilePath = path.join(
        workspaceRoot,
        "configuration",
        "host",
        "runtime-profile.json",
    );
    const errors = [];
    let profile;
    if (!fs.existsSync(profilePath)) {
        return {
            profile: undefined,
            errors: ["configuration/host/runtime-profile.json is missing."],
        };
    }
    try {
        profile = JSON.parse(fs.readFileSync(profilePath, "utf8"));
    } catch (error) {
        return {
            profile: undefined,
            errors: [
                `configuration/host/runtime-profile.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
    errors.push(...validateHostProfile(profile));
    const contractFile = path.join(workspaceRoot, SHARED_WIDGET_CONTRACT_FILE);
    if (!fs.existsSync(contractFile)) {
        errors.push(`${SHARED_WIDGET_CONTRACT_FILE} is missing.`);
    } else {
        const source = fs.readFileSync(contractFile, "utf8");
        const match = HOST_CONTRACT_VERSION_PATTERN.exec(source);
        if (!match) {
            errors.push(
                `${SHARED_WIDGET_CONTRACT_FILE} must export WIDGET_HOST_CONTRACT_VERSION.`,
            );
        } else if (
            isRecord(profile) &&
            match[1] !== profile["hostContractVersion"]
        ) {
            errors.push(
                `Host runtime profile hostContractVersion "${profile["hostContractVersion"]}" must match WIDGET_HOST_CONTRACT_VERSION "${match[1]}" in ${SHARED_WIDGET_CONTRACT_FILE}.`,
            );
        }
    }
    return { profile, errors };
}

export function loadHostProfile(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const { profile, errors } = readHostProfile(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Host runtime profile is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return profile;
}

export function isApprovedRemoteOrigin(url, profile) {
    try {
        const parsed = new URL(url);
        return (
            Array.isArray(profile.approvedRemoteOrigins) &&
            profile.approvedRemoteOrigins.includes(parsed.origin)
        );
    } catch {
        return false;
    }
}

export function normalizeRemoteOrigin(value) {
    return normalizeOrigin(value);
}
