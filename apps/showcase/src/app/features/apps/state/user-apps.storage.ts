import { isAppIconTone } from "../constants/create-app.constants";
import {
    CREATED_APPS_STORAGE_KEY,
    FAVOURITE_APPS_STORAGE_KEY,
} from "../constants/user-apps.constants";
import type { UserApp } from "../models/user-app.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function readStoredValue(key: string): string | null {
    if (typeof localStorage === "undefined") {
        return null;
    }
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function storeValue(key: string, value: string): void {
    if (typeof localStorage === "undefined") {
        return;
    }
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage can be unavailable in private or restricted contexts.
    }
}

function parseJson(value: string | null): unknown {
    if (value === null) {
        return undefined;
    }
    try {
        return JSON.parse(value) as unknown;
    } catch {
        return undefined;
    }
}

function parseFavouriteAppIds(value: unknown): readonly string[] {
    if (!Array.isArray(value)) {
        return [];
    }
    const ids = new Set<string>();
    for (const item of value) {
        if (isNonEmptyString(item)) {
            ids.add(item);
        }
    }
    return Array.from(ids);
}

function parseCreatedApp(value: unknown): UserApp | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const id = value["id"];
    const name = value["name"];
    const description = value["description"];
    const category = value["category"];
    const tags = value["tags"];
    const icon = value["icon"];
    const iconTone = value["iconTone"];
    const createdAt = value["createdAt"];
    if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(name) ||
        typeof description !== "string" ||
        !isNonEmptyString(category) ||
        !Array.isArray(tags) ||
        !isNonEmptyString(icon) ||
        !isAppIconTone(iconTone) ||
        !isNonEmptyString(createdAt)
    ) {
        return undefined;
    }
    const parsedTags: string[] = [];
    for (const tag of tags) {
        if (!isNonEmptyString(tag)) {
            return undefined;
        }
        parsedTags.push(tag);
    }
    return {
        id,
        name,
        description,
        category,
        tags: parsedTags,
        icon,
        iconTone,
        createdAt,
    };
}

function parseCreatedApps(value: unknown): readonly UserApp[] {
    if (!Array.isArray(value)) {
        return [];
    }
    const apps: UserApp[] = [];
    const seenIds = new Set<string>();
    for (const item of value) {
        const app = parseCreatedApp(item);
        if (!app || seenIds.has(app.id)) {
            continue;
        }
        seenIds.add(app.id);
        apps.push(app);
    }
    return apps;
}

export function readStoredFavouriteAppIds(): readonly string[] {
    return parseFavouriteAppIds(
        parseJson(readStoredValue(FAVOURITE_APPS_STORAGE_KEY)),
    );
}

export function readStoredCreatedApps(): readonly UserApp[] {
    return parseCreatedApps(
        parseJson(readStoredValue(CREATED_APPS_STORAGE_KEY)),
    );
}

export function storeFavouriteAppIds(ids: readonly string[]): void {
    storeValue(FAVOURITE_APPS_STORAGE_KEY, JSON.stringify(ids));
}

export function storeCreatedApps(apps: readonly UserApp[]): void {
    storeValue(CREATED_APPS_STORAGE_KEY, JSON.stringify(apps));
}
