import { computed, signal } from "@angular/core";
import type { Provider } from "@angular/core";
import { fn } from "storybook/test";
import type {
    AppCategoryRegistry,
} from "../../src/app/features/apps/models/app-category.model";
import {
    canonicalAppCategory,
    isAppCategory,
    resolveAppCategoryAccentTone,
} from "../../src/app/features/apps/models/app-category.model";
import {
    catalogAppToCard,
    type AppCardItem,
} from "../../src/app/features/apps/models/app-card.model";
import type { CatalogApp } from "../../src/app/features/apps/models/catalog-app.model";
import { AppCategoriesStore } from "../../src/app/features/apps/state/app-categories/app-categories.store";
import { AppCatalogStore } from "../../src/app/features/apps/state/app-catalog/app-catalog.store";
import { UserAppsStore } from "../../src/app/features/apps/state/user-apps.store";
import {
    createMockAppCategoryRegistry,
    createMockCatalogApp,
} from "../fixtures";

export interface AppCategoriesStoreStubOptions {
    readonly registry?: AppCategoryRegistry;
}

export function createAppCategoriesStoreStub(
    options: AppCategoriesStoreStubOptions = {},
): AppCategoriesStore {
    const registry = signal(
        options.registry ?? createMockAppCategoryRegistry(),
    ).asReadonly();
    const categories = computed(() => registry().categories);
    return {
        registry,
        categories,
        defaultCategory: computed(() => registry().defaultCategory),
        options: computed(() =>
            categories().map((category) => ({
                value: category.label,
                label: category.label,
            })),
        ),
        loaded: signal(true).asReadonly(),
        loading: signal(false).asReadonly(),
        loadError: signal(null).asReadonly(),
        canonicalCategory: (value: unknown) =>
            canonicalAppCategory(registry(), value),
        isCategory: (value: unknown): value is string =>
            isAppCategory(registry(), value),
        resolveAccentTone: (category: unknown) =>
            resolveAppCategoryAccentTone(registry(), category),
    } as unknown as AppCategoriesStore;
}

export interface AppCatalogStoreStubOptions {
    readonly apps?: readonly CatalogApp[];
    readonly loading?: boolean;
    readonly loadError?: Error | null;
    readonly saveError?: string | null;
    readonly saving?: boolean;
}

export function createAppCatalogStoreStub(
    options: AppCatalogStoreStubOptions = {},
): AppCatalogStore {
    const apps = signal<readonly CatalogApp[]>(
        options.apps ?? [
            createMockCatalogApp(),
            createMockCatalogApp({
                id: "data-studio",
                slug: "data-studio",
                name: "Data Studio",
                description: "Explore governed datasets and reports.",
                category: "Workflow",
                tags: ["data", "reporting"],
                icon: "database",
                iconTone: "info",
            }),
        ],
    );
    return {
        apps: apps.asReadonly(),
        cards: computed<readonly AppCardItem[]>(() =>
            apps().map((app) => catalogAppToCard(app)),
        ),
        loaded: signal(true).asReadonly(),
        loading: signal(options.loading ?? false).asReadonly(),
        loadError: signal<Error | null>(options.loadError ?? null).asReadonly(),
        saveError: signal<string | null>(
            options.saveError ?? null,
        ).asReadonly(),
        saving: signal(options.saving ?? false).asReadonly(),
        reload: fn().mockName("appCatalogStore.reload"),
        createApp: fn().mockName("appCatalogStore.createApp"),
        updateApp: fn().mockName("appCatalogStore.updateApp"),
        deleteApp: fn().mockName("appCatalogStore.deleteApp"),
        createWorkspace: fn().mockName("appCatalogStore.createWorkspace"),
        updateWorkspace: fn().mockName("appCatalogStore.updateWorkspace"),
        deleteWorkspace: fn().mockName("appCatalogStore.deleteWorkspace"),
    } as unknown as AppCatalogStore;
}

export interface UserAppsStoreStubOptions {
    readonly favouriteAppIds?: readonly string[];
}

export function createUserAppsStoreStub(
    options: UserAppsStoreStubOptions = {},
): UserAppsStore {
    const favouriteAppIds = signal<readonly string[]>(
        options.favouriteAppIds ?? ["core-dashboard"],
    );
    return {
        favouriteAppIds: favouriteAppIds.asReadonly(),
        loading: signal(false).asReadonly(),
        loadError: signal(null).asReadonly(),
        saveError: signal(null).asReadonly(),
        isFavourite: (appId: string) => favouriteAppIds().includes(appId),
        toggleFavourite: fn((appId: string) => {
            favouriteAppIds.update((current) =>
                current.includes(appId)
                    ? current.filter((id) => id !== appId)
                    : [...current, appId],
            );
        }).mockName("userAppsStore.toggleFavourite"),
    } as unknown as UserAppsStore;
}

export function appCategoriesStoryProviders(
    options: AppCategoriesStoreStubOptions = {},
): Provider[] {
    return [
        {
            provide: AppCategoriesStore,
            useValue: createAppCategoriesStoreStub(options),
        },
    ];
}

export function appCatalogStoryProviders(
    options: AppCatalogStoreStubOptions = {},
): Provider[] {
    return [
        {
            provide: AppCatalogStore,
            useValue: createAppCatalogStoreStub(options),
        },
    ];
}

export function userAppsStoryProviders(
    options: UserAppsStoreStubOptions = {},
): Provider[] {
    return [
        {
            provide: UserAppsStore,
            useValue: createUserAppsStoreStub(options),
        },
    ];
}

export function appsFixtureProviders(options: {
    readonly catalog?: AppCatalogStoreStubOptions;
    readonly userApps?: UserAppsStoreStubOptions;
    readonly categories?: AppCategoriesStoreStubOptions;
} = {}): Provider[] {
    return [
        ...appCatalogStoryProviders(options.catalog ?? {}),
        ...userAppsStoryProviders(options.userApps ?? {}),
        ...appCategoriesStoryProviders(options.categories ?? {}),
    ];
}
