import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
const DEFAULT_STATE_FILE = path.join(
    workspaceRoot,
    "tmp",
    "local-backend",
    "state.json",
);

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function defaultUserState() {
    return {
        preferences: {},
        workspaceWidgets: {},
        workspaceMetadata: {},
        appChannels: {},
        widgetState: {},
        userApps: {
            favouriteAppIds: [],
            createdApps: [],
        },
    };
}

function normalizeUserState(value) {
    const defaults = defaultUserState();
    if (!isRecord(value)) {
        return defaults;
    }
    const preferences = isRecord(value["preferences"])
        ? { ...value["preferences"] }
        : defaults.preferences;
    const workspaceWidgets = isRecord(value["workspaceWidgets"])
        ? { ...value["workspaceWidgets"] }
        : defaults.workspaceWidgets;
    const workspaceMetadata = isRecord(value["workspaceMetadata"])
        ? { ...value["workspaceMetadata"] }
        : defaults.workspaceMetadata;
    const appChannels = isRecord(value["appChannels"])
        ? { ...value["appChannels"] }
        : defaults.appChannels;
    const widgetState = isRecord(value["widgetState"])
        ? { ...value["widgetState"] }
        : {};
    if (isRecord(value["gridState"])) {
        for (const [key, entry] of Object.entries(value["gridState"])) {
            if (!(key in widgetState)) {
                widgetState[key] = entry;
            }
        }
    }
    const rawApps = isRecord(value["userApps"]) ? value["userApps"] : {};
    const favouriteAppIds = Array.isArray(rawApps["favouriteAppIds"])
        ? rawApps["favouriteAppIds"].filter(isNonEmptyString)
        : defaults.userApps.favouriteAppIds;
    const createdApps = Array.isArray(rawApps["createdApps"])
        ? rawApps["createdApps"].filter(isRecord)
        : defaults.userApps.createdApps;
    return {
        preferences,
        workspaceWidgets,
        workspaceMetadata,
        appChannels,
        widgetState,
        userApps: { favouriteAppIds, createdApps },
    };
}

function normalizeSessions(value) {
    const sessions = {};
    if (!isRecord(value)) {
        return sessions;
    }
    for (const [sessionId, session] of Object.entries(value)) {
        if (
            !isNonEmptyString(sessionId) ||
            !isRecord(session) ||
            !isNonEmptyString(session["accessToken"]) ||
            !isNonEmptyString(session["personaId"]) ||
            typeof session["expiresAt"] !== "number" ||
            !Number.isFinite(session["expiresAt"])
        ) {
            continue;
        }
        sessions[sessionId] = {
            accessToken: session["accessToken"],
            personaId: session["personaId"],
            expiresAt: session["expiresAt"],
        };
    }
    return sessions;
}

function normalizeState(value) {
    if (!isRecord(value)) {
        return { sessions: {}, users: {} };
    }
    const users = {};
    if (isRecord(value["users"])) {
        for (const [userId, userState] of Object.entries(value["users"])) {
            if (isNonEmptyString(userId)) {
                users[userId] = normalizeUserState(userState);
            }
        }
    }
    return {
        sessions: normalizeSessions(value["sessions"]),
        users,
    };
}

function resolveStateFilePath() {
    const configured = process.env["LOCAL_BACKEND_STATE_FILE"];
    if (!configured) {
        return DEFAULT_STATE_FILE;
    }
    return path.isAbsolute(configured)
        ? configured
        : path.resolve(workspaceRoot, configured);
}

export function getUserState(state, userId) {
    if (!isRecord(state.users[userId])) {
        state.users[userId] = defaultUserState();
    }
    return state.users[userId];
}

export function createStateStore() {
    const filePath = resolveStateFilePath();
    let state = { sessions: {}, users: {} };
    let writeChain = Promise.resolve();
    let writeSequence = 0;

    async function load() {
        try {
            const raw = await readFile(filePath, "utf8");
            state = normalizeState(JSON.parse(raw));
        } catch (error) {
            if (error?.code !== "ENOENT") {
                console.warn(
                    `[local-backend] Could not read state from ${filePath}; starting empty: ${error instanceof Error ? error.message : String(error)}`,
                );
            }
            state = { sessions: {}, users: {} };
        }
        return state;
    }

    function save() {
        const snapshot = `${JSON.stringify(state, null, 2)}\n`;
        const sequence = ++writeSequence;
        const write = writeChain
            .catch(() => undefined)
            .then(async () => {
                await mkdir(path.dirname(filePath), { recursive: true });
                const temporaryPath = `${filePath}.${process.pid}.${sequence}.tmp`;
                await writeFile(temporaryPath, snapshot, "utf8");
                await rename(temporaryPath, filePath);
            });
        writeChain = write;
        return write;
    }

    function reset() {
        for (const sessionId of Object.keys(state.sessions)) {
            delete state.sessions[sessionId];
        }
        for (const userId of Object.keys(state.users)) {
            delete state.users[userId];
        }
        return save();
    }

    return {
        filePath,
        load,
        save,
        reset,
        getState: () => state,
    };
}
