export const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const RELEASE_ID_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
export const CONTAINER_PATTERN = /^[a-z][a-z0-9_]*$/;
export const DIGEST_PATTERN = /^sha256:[a-f0-9]{64}$/;
export const BUILD_COMMIT_PATTERN = /^[a-f0-9]{7,40}$/;
export const ICON_TONES = new Set([
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
]);
export const EVIDENCE_STATUSES = new Set(["passed", "failed"]);
