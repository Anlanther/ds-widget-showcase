import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DateService } from "../date-service.mjs";
import { createSeedCatalog } from "./app-catalog.seed.mjs";
import {
    createSeedCompositions,
    normalizeStoredCompositions,
} from "./compositions.mjs";
import {
    appWorkspaceId,
    createDefaultWorkspace,
    isIconTone,
    isNonEmptyString,
    isRecord,
    normalizeStoredApp,
    normalizeWorkspaceInput,
    toKebabCase,
    uniqueSlug,
} from "./catalog.mjs";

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

function defaultUserState() {
    return {
        preferences: {},
        workspaceWidgets: {},
        appChannels: {},
        widgetState: {},
        userApps: {
            favouriteAppIds: [],
        },
    };
}

function normalizeUserState(value) {
    const defaults = defaultUserState();
    if (!isRecord(value)) {
        return {
            state: defaults,
            legacyCreatedApps: [],
            legacyWorkspaceMetadata: {},
        };
    }
    const preferences = isRecord(value["preferences"])
        ? { ...value["preferences"] }
        : defaults.preferences;
    const workspaceWidgets = isRecord(value["workspaceWidgets"])
        ? { ...value["workspaceWidgets"] }
        : defaults.workspaceWidgets;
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
    const legacyCreatedApps = Array.isArray(rawApps["createdApps"])
        ? rawApps["createdApps"].filter(isRecord)
        : [];
    const legacyWorkspaceMetadata = isRecord(value["workspaceMetadata"])
        ? { ...value["workspaceMetadata"] }
        : {};
    return {
        state: {
            preferences,
            workspaceWidgets,
            appChannels,
            widgetState,
            userApps: { favouriteAppIds },
        },
        legacyCreatedApps,
        legacyWorkspaceMetadata,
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
    let changed = false;
    const rawCatalog =
        isRecord(value) && isRecord(value["catalog"]) ? value["catalog"] : null;
    let catalog;
    if (rawCatalog && rawCatalog["seeded"] === true) {
        const apps = [];
        const rawApps = Array.isArray(rawCatalog["apps"])
            ? rawCatalog["apps"]
            : [];
        for (const rawApp of rawApps) {
            const app = normalizeStoredApp(rawApp);
            if (app) {
                apps.push(app);
            } else {
                changed = true;
            }
        }
        catalog = { seeded: true, apps };
    } else {
        catalog = createSeedCatalog();
        changed = true;
    }
    const users = {};
    const legacyUsers = [];
    if (isRecord(value) && isRecord(value["users"])) {
        for (const [userId, rawUserState] of Object.entries(value["users"])) {
            if (!isNonEmptyString(userId)) {
                continue;
            }
            const migrated = normalizeUserState(rawUserState);
            users[userId] = migrated.state;
            if (
                migrated.legacyCreatedApps.length > 0 ||
                Object.keys(migrated.legacyWorkspaceMetadata).length > 0
            ) {
                changed = true;
                legacyUsers.push({
                    userId,
                    createdApps: migrated.legacyCreatedApps,
                    workspaceMetadata: migrated.legacyWorkspaceMetadata,
                });
            }
        }
    }
    const normalizedCompositions = normalizeStoredCompositions(
        isRecord(value) ? value["compositions"] : undefined,
    );
    if (normalizedCompositions.changed) {
        changed = true;
    }
    return {
        state: {
            sessions: normalizeSessions(
                isRecord(value) ? value["sessions"] : undefined,
            ),
            users,
            catalog,
            compositions: normalizedCompositions.compositions,
        },
        legacyUsers,
        changed,
    };
}

function migrateLegacyCatalogData(state, legacyUsers) {
    if (legacyUsers.length === 0) {
        return;
    }
    const now = DateService.nowISO();
    const existingIds = new Set(state.catalog.apps.map((app) => app.id));
    const existingSlugs = new Set(state.catalog.apps.map((app) => app.slug));
    for (const legacyUser of legacyUsers) {
        for (const rawApp of legacyUser.createdApps) {
            const id = rawApp["id"];
            const name = rawApp["name"];
            if (
                !isNonEmptyString(id) ||
                existingIds.has(id) ||
                !isNonEmptyString(name)
            ) {
                continue;
            }
            const icon = isNonEmptyString(rawApp["icon"])
                ? rawApp["icon"].trim()
                : "grid";
            const iconTone = isIconTone(rawApp["iconTone"])
                ? rawApp["iconTone"]
                : "primary";
            const description =
                typeof rawApp["description"] === "string"
                    ? rawApp["description"].trim()
                    : "";
            const category = isNonEmptyString(rawApp["category"])
                ? rawApp["category"].trim()
                : "Personal";
            const tags = Array.isArray(rawApp["tags"])
                ? rawApp["tags"].filter(isNonEmptyString)
                : [];
            const createdAt = isNonEmptyString(rawApp["createdAt"])
                ? rawApp["createdAt"]
                : now;
            const slug = uniqueSlug(toKebabCase(name), existingSlugs);
            existingSlugs.add(slug);
            existingIds.add(id);
            state.catalog.apps.push({
                id,
                slug,
                name: name.trim(),
                description,
                category,
                tags,
                icon,
                iconTone,
                origin: "managed",
                workspaces: [
                    createDefaultWorkspace(
                        name.trim(),
                        icon,
                        description,
                        createdAt,
                    ),
                ],
                createdAt,
                updatedAt: createdAt,
            });
        }
    }
    for (const legacyUser of legacyUsers) {
        for (const [workspaceId, rawMetadata] of Object.entries(
            legacyUser.workspaceMetadata,
        )) {
            let metadata;
            try {
                metadata = normalizeWorkspaceInput(rawMetadata);
            } catch {
                continue;
            }
            for (const app of state.catalog.apps) {
                const workspace = app.workspaces.find(
                    (item) => appWorkspaceId(app.id, item.key) === workspaceId,
                );
                if (!workspace) {
                    continue;
                }
                workspace.label = metadata.label;
                workspace.icon = metadata.icon;
                workspace.description = metadata.description;
                delete workspace.badge;
                delete workspace.badgeVariant;
                if (metadata.badge) {
                    workspace.badge = metadata.badge;
                    workspace.badgeVariant = metadata.badgeVariant ?? "neutral";
                }
                workspace.updatedAt = now;
                app.updatedAt = now;
                break;
            }
        }
    }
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
    let state = {
        sessions: {},
        users: {},
        catalog: createSeedCatalog(),
        compositions: createSeedCompositions(),
    };
    let writeChain = Promise.resolve();
    let writeSequence = 0;

    async function load() {
        let loadedFromFile = false;
        try {
            const raw = await readFile(filePath, "utf8");
            const parsed = JSON.parse(raw);
            loadedFromFile = true;
            const normalized = normalizeState(parsed);
            migrateLegacyCatalogData(normalized.state, normalized.legacyUsers);
            state = normalized.state;
            if (normalized.changed) {
                await save();
            }
        } catch (error) {
            if (error?.code !== "ENOENT") {
                console.warn(
                    `[local-backend] Could not read state from ${filePath}; starting empty: ${error instanceof Error ? error.message : String(error)}`,
                );
            }
            if (!loadedFromFile) {
                state = {
                    sessions: {},
                    users: {},
                    catalog: createSeedCatalog(),
                    compositions: createSeedCompositions(),
                };
            }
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
        state.catalog = createSeedCatalog();
        state.compositions = createSeedCompositions();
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
