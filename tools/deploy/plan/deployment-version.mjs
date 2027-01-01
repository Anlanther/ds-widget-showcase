import semver from "semver";

function isValidVersion(value) {
    return typeof value === "string" && semver.valid(value.trim()) !== null;
}

export function resolveDeploymentVersion({ version, env = {} }) {
    const trimmed = typeof version === "string" ? version.trim() : "";
    if (trimmed.length > 0) {
        if (!isValidVersion(trimmed)) {
            throw new Error(
                `Version "${trimmed}" must be a semantic version such as 1.4.0.`,
            );
        }
        return trimmed;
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
