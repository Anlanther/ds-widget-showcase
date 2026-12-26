import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { Observable } from "rxjs";
import { map } from "rxjs";
import type {
    AppCategoryDefinition,
    AppCategoryRegistry,
} from "../../models/app-category.model";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function parseCategory(
    value: unknown,
    index: number,
): AppCategoryDefinition {
    if (
        !isRecord(value) ||
        !isNonEmptyString(value["id"]) ||
        !KEBAB_CASE.test(value["id"].trim()) ||
        !isNonEmptyString(value["label"]) ||
        !isNonEmptyString(value["accentTone"]) ||
        !KEBAB_CASE.test(value["accentTone"].trim())
    ) {
        throw new Error(
            `The app category registry response was invalid at categories[${index}].`,
        );
    }
    return {
        id: value["id"].trim(),
        label: value["label"].trim(),
        accentTone: value["accentTone"].trim(),
    };
}

export function parseAppCategoryRegistry(
    value: unknown,
): AppCategoryRegistry {
    if (
        !isRecord(value) ||
        typeof value["schemaVersion"] !== "number" ||
        !isNonEmptyString(value["defaultCategory"]) ||
        !Array.isArray(value["categories"]) ||
        value["categories"].length === 0
    ) {
        throw new Error("The app category registry response was invalid.");
    }
    const categories = value["categories"].map(parseCategory);
    const labels = new Set<string>();
    for (const category of categories) {
        const key = category.label.toLowerCase();
        if (labels.has(key)) {
            throw new Error(
                `The app category registry response contains duplicate label "${category.label}".`,
            );
        }
        labels.add(key);
    }
    const defaultCategory = value["defaultCategory"].trim();
    if (
        !categories.some((category) => category.label === defaultCategory)
    ) {
        throw new Error(
            "The app category registry response has an unknown default category.",
        );
    }
    return {
        schemaVersion: value["schemaVersion"],
        defaultCategory,
        categories,
    };
}

@Service()
export class AppCategoriesPersistence {
    private readonly http = inject(HttpClient);

    load(): Observable<AppCategoryRegistry> {
        return this.http
            .get<unknown>("/api/app-categories")
            .pipe(map(parseAppCategoryRegistry));
    }
}
