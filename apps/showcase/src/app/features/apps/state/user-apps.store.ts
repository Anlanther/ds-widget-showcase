import { Injectable, signal } from "@angular/core";
import { CREATE_APP_DEFAULT_CATEGORY } from "../constants/create-app.constants";
import type { CreateAppValue, UserApp } from "../models/user-app.model";
import { createUserAppId } from "../models/user-app.model";
import {
    readStoredCreatedApps,
    readStoredFavouriteAppIds,
    storeCreatedApps,
    storeFavouriteAppIds,
} from "./user-apps.storage";

/**
 * Route-scoped feature state for user-specific app preferences and created apps.
 * Favourites and created apps persist in localStorage and mutate through intent methods.
 */
@Injectable()
export class UserAppsStore {
    private readonly favouriteAppIdsState = signal<readonly string[]>(
        readStoredFavouriteAppIds(),
    );
    private readonly createdAppsState = signal<readonly UserApp[]>(
        readStoredCreatedApps(),
    );

    readonly favouriteAppIds = this.favouriteAppIdsState.asReadonly();
    readonly createdApps = this.createdAppsState.asReadonly();

    isFavourite(appId: string): boolean {
        return this.favouriteAppIdsState().includes(appId);
    }

    toggleFavourite(appId: string): void {
        const current = this.favouriteAppIdsState();
        const next = current.includes(appId)
            ? current.filter((id) => id !== appId)
            : [...current, appId];
        this.favouriteAppIdsState.set(next);
        storeFavouriteAppIds(next);
    }

    createApp(value: CreateAppValue): UserApp | undefined {
        const name = value.name.trim();
        if (!name) {
            return undefined;
        }
        const app: UserApp = {
            id: createUserAppId(),
            name,
            description: value.description.trim(),
            category: value.category.trim() || CREATE_APP_DEFAULT_CATEGORY,
            tags: [...value.tags],
            icon: value.icon,
            iconTone: value.iconTone,
            createdAt: new Date().toISOString(),
        };
        const next = [app, ...this.createdAppsState()];
        this.createdAppsState.set(next);
        storeCreatedApps(next);
        return app;
    }

    removeCreatedApp(appId: string): UserApp | undefined {
        const current = this.createdAppsState();
        const removed = current.find((app) => app.id === appId);
        if (!removed) {
            return undefined;
        }
        const nextApps = current.filter((app) => app.id !== appId);
        this.createdAppsState.set(nextApps);
        storeCreatedApps(nextApps);

        const favourites = this.favouriteAppIdsState();
        if (favourites.includes(appId)) {
            const nextFavourites = favourites.filter((id) => id !== appId);
            this.favouriteAppIdsState.set(nextFavourites);
            storeFavouriteAppIds(nextFavourites);
        }
        return removed;
    }
}
