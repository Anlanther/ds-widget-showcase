import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { DsCardIconTone } from "@design-system/ui";
import { firstValueFrom } from "rxjs";
import { isAppIconTone } from "../constants/create-app.constants";
import type { UserApp } from "../models/user-app.model";

export interface UserAppsSnapshot {
    readonly favouriteAppIds: readonly string[];
    readonly createdApps: readonly UserApp[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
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
        iconTone: iconTone as DsCardIconTone,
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

export function parseUserAppsSnapshot(value: unknown): UserAppsSnapshot {
    if (!isRecord(value)) {
        return { favouriteAppIds: [], createdApps: [] };
    }
    return {
        favouriteAppIds: parseFavouriteAppIds(value["favouriteAppIds"]),
        createdApps: parseCreatedApps(value["createdApps"]),
    };
}

@Service()
export class UserAppsPersistence {
    private readonly http = inject(HttpClient);

    async load(): Promise<UserAppsSnapshot> {
        const payload = await firstValueFrom(
            this.http.get<unknown>("/api/me/apps"),
        );
        return parseUserAppsSnapshot(payload);
    }

    async save(snapshot: UserAppsSnapshot): Promise<void> {
        await firstValueFrom(
            this.http.put<unknown>("/api/me/apps", snapshot),
        );
    }
}
