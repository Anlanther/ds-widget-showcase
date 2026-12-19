import {
    SUGGESTED_APP_CATEGORY_WEIGHT,
    SUGGESTED_APP_FALLBACK_REASON,
    SUGGESTED_APP_LIMIT,
    SUGGESTED_APP_STARTING_REASON,
    SUGGESTED_APP_TAG_WEIGHT,
} from "../constants/suggested-apps.constants";
import type { AppCardItem } from "../models/app-card.model";
import type { BuiltInApp } from "../models/built-in-app.model";
import { builtInAppToCard } from "../models/built-in-app.model";
import type { UserApp } from "../models/user-app.model";

interface InterestProfile {
    readonly categories: ReadonlySet<string>;
    readonly tags: ReadonlySet<string>;
}

interface ScoredBuiltInApp {
    readonly app: BuiltInApp;
    readonly score: number;
    readonly reason?: string;
}

function collectInterestProfile(
    builtInApps: readonly BuiltInApp[],
    favouriteAppIds: ReadonlySet<string>,
    createdApps: readonly UserApp[],
): InterestProfile {
    const categories = new Set<string>();
    const tags = new Set<string>();
    const addInterest = (
        category: string,
        appTags: readonly string[],
    ): void => {
        categories.add(category.toLowerCase());
        for (const tag of appTags) {
            tags.add(tag.toLowerCase());
        }
    };
    for (const app of builtInApps) {
        if (favouriteAppIds.has(app.id)) {
            addInterest(app.category, app.tags);
        }
    }
    for (const app of createdApps) {
        addInterest(app.category, app.tags);
    }
    return { categories, tags };
}

function scoreBuiltInApp(
    app: BuiltInApp,
    profile: InterestProfile,
): ScoredBuiltInApp {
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
    builtInApps: readonly BuiltInApp[],
    favouriteAppIds: ReadonlySet<string>,
    createdApps: readonly UserApp[],
): readonly AppCardItem[] {
    const candidates = builtInApps.filter(
        (app) => !favouriteAppIds.has(app.id),
    );
    const profile = collectInterestProfile(
        builtInApps,
        favouriteAppIds,
        createdApps,
    );
    const hasInterests = profile.categories.size > 0 || profile.tags.size > 0;
    const scored = candidates.map((app) => scoreBuiltInApp(app, profile));
    scored.sort(
        (first, second) =>
            second.score - first.score ||
            first.app.name.localeCompare(second.app.name),
    );
    return scored
        .slice(0, SUGGESTED_APP_LIMIT)
        .map(({ app, reason }) =>
            builtInAppToCard(
                app,
                hasInterests
                    ? (reason ?? SUGGESTED_APP_FALLBACK_REASON)
                    : SUGGESTED_APP_STARTING_REASON,
            ),
        );
}
