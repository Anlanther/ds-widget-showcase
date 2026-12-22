import {
    SUGGESTED_APP_CATEGORY_WEIGHT,
    SUGGESTED_APP_FALLBACK_REASON,
    SUGGESTED_APP_LIMIT,
    SUGGESTED_APP_STARTING_REASON,
    SUGGESTED_APP_TAG_WEIGHT,
} from "../constants/suggested-apps.constants";
import type { AppCardItem } from "../models/app-card.model";
import { catalogAppToCard } from "../models/app-card.model";
import type { CatalogApp } from "../models/catalog-app.model";

interface InterestProfile {
    readonly categories: ReadonlySet<string>;
    readonly tags: ReadonlySet<string>;
}

interface ScoredApp {
    readonly app: CatalogApp;
    readonly score: number;
    readonly reason?: string;
}

function collectInterestProfile(
    apps: readonly CatalogApp[],
    favouriteAppIds: ReadonlySet<string>,
): InterestProfile {
    const categories = new Set<string>();
    const tags = new Set<string>();
    for (const app of apps) {
        if (!favouriteAppIds.has(app.id)) {
            continue;
        }
        categories.add(app.category.toLowerCase());
        for (const tag of app.tags) {
            tags.add(tag.toLowerCase());
        }
    }
    return { categories, tags };
}

function scoreApp(app: CatalogApp, profile: InterestProfile): ScoredApp {
    let score = 0;
    let reason: string | undefined;
    if (profile.categories.has(app.category.toLowerCase())) {
        score += SUGGESTED_APP_CATEGORY_WEIGHT;
        reason = `More in ${app.category}`;
    }
    let matchedTags = 0;
    let firstMatchedTag: string | undefined;
    for (const tag of app.tags) {
        if (profile.tags.has(tag.toLowerCase())) {
            matchedTags += 1;
            if (!firstMatchedTag) {
                firstMatchedTag = tag;
            }
        }
    }
    if (matchedTags > 0) {
        score += matchedTags * SUGGESTED_APP_TAG_WEIGHT;
        if (!reason && firstMatchedTag) {
            reason = `Matches ${firstMatchedTag}`;
        }
    }
    return { app, score, reason };
}

export function buildSuggestedAppCards(
    apps: readonly CatalogApp[],
    favouriteAppIds: ReadonlySet<string>,
): readonly AppCardItem[] {
    const candidates = apps.filter((app) => !favouriteAppIds.has(app.id));
    const profile = collectInterestProfile(apps, favouriteAppIds);
    const hasInterests = profile.categories.size > 0 || profile.tags.size > 0;
    const scored = candidates.map((app) => scoreApp(app, profile));
    scored.sort(
        (first, second) =>
            second.score - first.score ||
            first.app.name.localeCompare(second.app.name),
    );
    return scored
        .slice(0, SUGGESTED_APP_LIMIT)
        .map(({ app, reason }) =>
            catalogAppToCard(
                app,
                hasInterests
                    ? (reason ?? SUGGESTED_APP_FALLBACK_REASON)
                    : SUGGESTED_APP_STARTING_REASON,
            ),
        );
}
