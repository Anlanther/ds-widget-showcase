import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { firstValueFrom } from "rxjs";

export interface UserAppsSnapshot {
    readonly favouriteAppIds: readonly string[];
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

export function parseUserAppsSnapshot(value: unknown): UserAppsSnapshot {
    if (!isRecord(value)) {
        return { favouriteAppIds: [] };
    }
    return {
        favouriteAppIds: parseFavouriteAppIds(value["favouriteAppIds"]),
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
