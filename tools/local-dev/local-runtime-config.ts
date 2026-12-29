import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const RUNTIME_CONFIG_FILE = path.join(
    "apps",
    "showcase",
    "public",
    "runtime-config.json",
);

interface LocalReleaseMetadata {
    readonly version: string | null;
    readonly commit: string | null;
    readonly servedAt: string | null;
}

interface LoadLocalRuntimeConfigOptions {
    readonly servedAt?: string | null;
    readonly readFile?: (filePath: string, encoding: "utf8") => string;
    readonly runGit?: (workspaceRoot: string, args: string[]) => string;
    readonly env?: Readonly<Record<string, string | undefined>>;
}

type GitRunner = (workspaceRoot: string, args: string[]) => string;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readGitCommit(
    workspaceRoot: string,
    runGit: GitRunner,
    env: Readonly<Record<string, string | undefined>>,
): string | null {
    const output = runGit(workspaceRoot, ["rev-parse", "HEAD"]);
    const commit = typeof output === "string" ? output.trim() : "";
    if (commit.length > 0) {
        return commit;
    }
    const envCommit = env["GITHUB_SHA"];
    return typeof envCommit === "string" && envCommit.trim().length > 0
        ? envCommit.trim()
        : null;
}

function defaultRunGit(workspaceRoot: string, args: string[]): string {
    const result = spawnSync("git", args, {
        cwd: workspaceRoot,
        encoding: "utf8",
    });
    return result.status === 0 ? result.stdout : "";
}

function readPackageVersion(
    workspaceRoot: string,
    readFile: (filePath: string, encoding: "utf8") => string,
): string | null {
    try {
        const parsed: unknown = JSON.parse(
            readFile(path.join(workspaceRoot, "package.json"), "utf8"),
        );
        return isRecord(parsed) &&
            typeof parsed["version"] === "string" &&
            parsed["version"].trim().length > 0
            ? parsed["version"].trim()
            : null;
    } catch {
        return null;
    }
}

export function withLocalReleaseMetadata(
    baseConfig: Record<string, unknown>,
    metadata: LocalReleaseMetadata,
): Record<string, unknown> {
    const release = isRecord(baseConfig["release"])
        ? baseConfig["release"]
        : {};
    return {
        ...baseConfig,
        release: {
            ...release,
            environment: "local",
            version: metadata.version ?? null,
            commit: metadata.commit ?? null,
            servedAt: metadata.servedAt ?? null,
        },
    };
}

export function loadLocalRuntimeConfig(
    workspaceRoot: string,
    {
        servedAt = null,
        readFile = readFileSync,
        runGit = defaultRunGit,
        env = process.env,
    }: LoadLocalRuntimeConfigOptions = {},
): Record<string, unknown> | null {
    const configPath = path.join(workspaceRoot, RUNTIME_CONFIG_FILE);
    let baseConfig: unknown;
    try {
        baseConfig = JSON.parse(readFile(configPath, "utf8"));
    } catch {
        return null;
    }
    if (!isRecord(baseConfig)) {
        return null;
    }
    return withLocalReleaseMetadata(baseConfig, {
        version: readPackageVersion(workspaceRoot, readFile),
        commit: readGitCommit(workspaceRoot, runGit, env),
        servedAt,
    });
}

export function createLocalRuntimeConfigMiddleware(
    runtimeConfig: Record<string, unknown>,
): (
    request: { url?: string; method?: string },
    response: {
        statusCode: number;
        setHeader(name: string, value: string): void;
        end(body?: string): void;
    },
    next: () => void,
) => void {
    const body = `${JSON.stringify(runtimeConfig, null, 4)}\n`;
    return (request, response, next) => {
        const requestUrl = new URL(request.url ?? "/", "http://localhost");
        if (
            requestUrl.pathname !== "/runtime-config.json" ||
            (request.method !== "GET" && request.method !== "HEAD")
        ) {
            next();
            return;
        }
        response.statusCode = 200;
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Cache-Control", "no-store");
        if (request.method === "HEAD") {
            response.end();
            return;
        }
        response.end(body);
    };
}
