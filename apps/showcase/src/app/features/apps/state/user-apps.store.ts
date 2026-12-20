import { Injectable, computed, inject, resource, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import { CREATE_APP_DEFAULT_CATEGORY } from "../constants/create-app.constants";
import type { CreateAppValue, UserApp } from "../models/user-app.model";
import { createUserAppId } from "../models/user-app.model";
import {
    UserAppsPersistence,
    type UserAppsSnapshot,
} from "./user-apps.persistence";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "User app preferences could not be saved.";
}

/**
 * Route-scoped feature state for user-specific app preferences and created apps.
 * Favourites and created apps load from the backend and mutate through intent methods.
 */
@Injectable()
export class UserAppsStore {
    private readonly persistence = inject(UserAppsPersistence);
    private readonly persisted = resource({
        loader: () => this.persistence.load(),
        debugName: "userApps.persisted",
    });
    private readonly favouriteOverrides = signal<readonly string[] | null>(
        null,
        { debugName: "userApps.favouriteOverrides" },
    );
    private readonly createdOverrides = signal<readonly UserApp[] | null>(
        null,
        { debugName: "userApps.createdOverrides" },
    );
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "userApps.saveError",
    });
    private saveChain: Promise<void> = Promise.resolve();

    readonly favouriteAppIds = computed(
        () =>
            this.favouriteOverrides() ??
            this.persisted.value()?.favouriteAppIds ??
            [],
        { debugName: "userApps.favouriteAppIds" },
    );
    readonly createdApps = computed(
        () =>
            this.createdOverrides() ??
            this.persisted.value()?.createdApps ??
            [],
        { debugName: "userApps.createdApps" },
    );
    readonly loading = this.persisted.isLoading;
    readonly loadError = this.persisted.error;
    readonly saveError = this.saveErrorState.asReadonly();

    isFavourite(appId: string): boolean {
        return this.favouriteAppIds().includes(appId);
    }

    toggleFavourite(appId: string): void {
        const current = this.favouriteAppIds();
        const next = current.includes(appId)
            ? current.filter((id) => id !== appId)
            : [...current, appId];
        this.favouriteOverrides.set(next);
        this.persist({
            favouriteAppIds: next,
            createdApps: this.createdApps(),
        });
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
            createdAt: DateService.nowISO(),
        };
        const next = [app, ...this.createdApps()];
        this.createdOverrides.set(next);
        this.persist({
            favouriteAppIds: this.favouriteAppIds(),
            createdApps: next,
        });
        return app;
    }

    removeCreatedApp(appId: string): UserApp | undefined {
        const current = this.createdApps();
        const removed = current.find((app) => app.id === appId);
        if (!removed) {
            return undefined;
        }
        const nextApps = current.filter((app) => app.id !== appId);
        this.createdOverrides.set(nextApps);

        const favourites = this.favouriteAppIds();
        const nextFavourites = favourites.includes(appId)
            ? favourites.filter((id) => id !== appId)
            : favourites;
        if (nextFavourites !== favourites) {
            this.favouriteOverrides.set(nextFavourites);
        }
        this.persist({
            favouriteAppIds: nextFavourites,
            createdApps: nextApps,
        });
        return removed;
    }

    private persist(snapshot: UserAppsSnapshot): void {
        this.saveChain = this.saveChain
            .catch(() => undefined)
            .then(async () => {
                try {
                    await this.persistence.save(snapshot);
                    this.saveErrorState.set(null);
                } catch (error: unknown) {
                    this.saveErrorState.set(toErrorMessage(error));
                }
            });
    }
}
