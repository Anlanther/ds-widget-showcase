import { CORE_FILTER_CONFIGS } from "../constants/core-filter-defaults.constants";
import { CORE_RATING_OPTIONS } from "../constants/core-filter-options.constants";
import type {
    CoreFilterBroadcastPayload,
    CoreRatingValue,
    CoreSavedFilters,
} from "../models/core-filter-option.model";

export function buildCoreFilterBroadcast(
    filters: CoreSavedFilters,
): readonly CoreFilterBroadcastPayload[] {
    const payloads: CoreFilterBroadcastPayload[] = [];
    if (filters.country && filters.country.length > 0) {
        payloads.push({
            key: "country",
            displayName: CORE_FILTER_CONFIGS.country.displayName,
            summary: filters.country.join(", "),
        });
    }
    if (filters.date) {
        payloads.push({
            key: "date",
            displayName: CORE_FILTER_CONFIGS.date.displayName,
            summary: filters.date,
        });
    }
    if (filters.industry && filters.industry.trim().length > 0) {
        payloads.push({
            key: "industry",
            displayName: CORE_FILTER_CONFIGS.industry.displayName,
            summary: filters.industry,
        });
    }
    if (filters.company && filters.company.length > 0) {
        payloads.push({
            key: "company",
            displayName: CORE_FILTER_CONFIGS.company.displayName,
            summary: filters.company.join(", "),
        });
    }
    const ratings = selectedRatingLabels(filters.rating);
    if (ratings.length > 0) {
        payloads.push({
            key: "rating",
            displayName: CORE_FILTER_CONFIGS.rating.displayName,
            summary: ratings.join(", "),
        });
    }
    return payloads;
}

export function formatCoreFilterBroadcast(
    payloads: readonly CoreFilterBroadcastPayload[],
): string {
    return payloads
        .map((payload) => `${payload.displayName}: ${payload.summary}`)
        .join("; ");
}

function selectedRatingLabels(rating: CoreRatingValue | undefined): string[] {
    if (!rating) {
        return [];
    }
    return CORE_RATING_OPTIONS.filter((option) => rating[option.key]).map(
        (option) => option.label,
    );
}
