export const TEAM_HANDLE_PREFIX = "@showcase/";

const TEAM_ID_PATTERN = /^team-[a-z0-9]+(-[a-z0-9]+)*$/;

export function isTeamId(value) {
    return typeof value === "string" && TEAM_ID_PATTERN.test(value);
}

export function validateTeamList(value, label) {
    if (!Array.isArray(value) || value.length === 0 || !value.every(isTeamId)) {
        return [
            `${label} must be a non-empty array of team IDs such as team-core.`,
        ];
    }
    return [];
}
