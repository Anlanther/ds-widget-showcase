import fs from "node:fs";

function appendGithubFile(targetVariable, contents, missingMessage, env) {
    const target = env[targetVariable];
    if (!target) {
        throw new Error(missingMessage);
    }
    fs.appendFileSync(target, contents, "utf8");
}

export function appendGithubEnv(contents, env = process.env) {
    appendGithubFile(
        "GITHUB_ENV",
        contents,
        "--github-env requires the GITHUB_ENV environment variable.",
        env,
    );
}

export function appendGithubOutputs(outputs, env = process.env) {
    const lines = Object.entries(outputs)
        .map(([key, value]) => `${key}=${value}`)
        .join("\n");
    appendGithubFile(
        "GITHUB_OUTPUT",
        `${lines}\n`,
        "--github-output requires GITHUB_OUTPUT.",
        env,
    );
}

export function appendGithubSummary(contents, env = process.env) {
    appendGithubFile(
        "GITHUB_STEP_SUMMARY",
        contents,
        "--github-summary requires GITHUB_STEP_SUMMARY.",
        env,
    );
}
