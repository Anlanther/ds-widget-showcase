import { Injectable, computed, inject } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import type { DsSelectOption } from "@design-system/forms";
import {
    FALLBACK_APP_CATEGORY_REGISTRY,
    canonicalAppCategory,
    isAppCategory,
    resolveAppCategoryAccentTone,
} from "../../models/app-category.model";
import type { AppCategoryRegistry } from "../../models/app-category.model";
import { AppCategoriesPersistence } from "./app-categories.persistence";

/**
 * Route-scoped shared app category registry state.
 * Loads the canonical category list from the backend catalog and resolves
 * category labels to configured accent palette keys.
 */
@Injectable()
export class AppCategoriesStore {
    private readonly persistence = inject(AppCategoriesPersistence);
    private readonly persisted = rxResource({
        stream: () => this.persistence.load(),
        debugName: "appCategories.persisted",
    });

    readonly registry = computed<AppCategoryRegistry>(
        () =>
            this.persisted.error()
                ? FALLBACK_APP_CATEGORY_REGISTRY
                : (this.persisted.value() ?? FALLBACK_APP_CATEGORY_REGISTRY),
        { debugName: "appCategories.registry" },
    );
    readonly categories = computed(() => this.registry().categories, {
        debugName: "appCategories.categories",
    });
    readonly defaultCategory = computed(() => this.registry().defaultCategory, {
        debugName: "appCategories.defaultCategory",
    });
    readonly options = computed<readonly DsSelectOption[]>(
        () =>
            this.categories().map((category) => ({
                value: category.label,
                label: category.label,
            })),
        { debugName: "appCategories.options" },
    );
    readonly loaded = computed(
        () => !this.persisted.error() && this.persisted.value() !== undefined,
        { debugName: "appCategories.loaded" },
    );
    readonly loading = this.persisted.isLoading;
    readonly loadError = this.persisted.error;

    canonicalCategory(value: unknown): string | undefined {
        return canonicalAppCategory(this.registry(), value);
    }

    isCategory(value: unknown): value is string {
        return isAppCategory(this.registry(), value);
    }

    resolveAccentTone(category: unknown): string {
        return resolveAppCategoryAccentTone(this.registry(), category);
    }
}
