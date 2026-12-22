import { Injectable, computed, inject, resource, signal } from "@angular/core";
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
 * Route-scoped feature state for per-user app favourites.
 * Favourites load from the backend and mutate through intent methods.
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
        this.persist({ favouriteAppIds: next });
    }

    removeFavourite(appId: string): void {
        const current = this.favouriteAppIds();
        if (!current.includes(appId)) {
            return;
        }
        const next = current.filter((id) => id !== appId);
        this.favouriteOverrides.set(next);
        this.persist({ favouriteAppIds: next });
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
