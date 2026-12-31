import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import { createSeedAccessPolicyState } from "../auth/access-policy.mjs";
import { createSeedCompositionState } from "../compositions.mjs";
import { createSeedReleaseState, resetReleaseState } from "../releases.mjs";
import { resetWidgetUsageState } from "../widget-lifecycle.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { migrateLegacyCatalogData } from "./legacy-state-migration.mjs";
import { defaultUserState, normalizeState } from "./state-normalization.mjs";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);
const DEFAULT_STATE_FILE = path.join(
    workspaceRoot,
    "tmp",
    "local-backend",
    "state.json",
);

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

function createInitialState() {
    return {
        sessions: {},
        users: {},
        catalog: createSeedCatalog(),
        accessPolicies: createSeedAccessPolicyState(),
        ...createSeedCompositionState(),
        ...createSeedReleaseState(),
        widgetUsage: { seeded: true, entries: {} },
    };
}

export function createStateStore() {
    const filePath = resolveStateFilePath();
    let state = createInitialState();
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
                state = createInitialState();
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
        state.accessPolicies = createSeedAccessPolicyState();
        const compositionState = createSeedCompositionState();
        state.compositions = compositionState.compositions;
        state.compositionPublications =
            compositionState.compositionPublications;
        resetReleaseState(state);
        resetWidgetUsageState(state);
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
