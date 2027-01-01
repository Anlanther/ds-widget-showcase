import semver from "semver";
import { MOCK_ENVIRONMENT } from "../widget-environments.mjs";

function isValidVersion(value) {
    return typeof value === "string" && semver.valid(value.trim()) !== null;
}

export function resolveDeploymentVersion({ environment, version, env }) {
    const trimmed = typeof version === "string" ? version.trim() : "";
    if (trimmed.length > 0) {
        if (!isValidVersion(trimmed)) {
            throw new Error(
                `Version "${trimmed}" must be a semantic version such as 1.4.0.`,
            );
        }
        return trimmed;
    }
    if (environment !== MOCK_ENVIRONMENT) {
        throw new Error(
            `Provide --version <semver> for widget deployment environment "${environment}".`,
        );
    }
    const configuredRunNumber = env["GITHUB_RUN_NUMBER"];
    const runNumber =
        typeof configuredRunNumber === "string" &&
        /^[0-9A-Za-z-]+$/u.test(configuredRunNumber.trim())
            ? configuredRunNumber.trim()
            : "0";
    const candidate = `0.0.0-mock.${runNumber}`;
    if (!isValidVersion(candidate)) {
        throw new Error(
            `Generated mock version "${candidate}" is not a semantic version.`,
        );
    }
    return candidate;
}
