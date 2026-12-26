import type { CreditRating } from "../research-service.types";

const MOCK_CREDIT_RATINGS: readonly CreditRating[] = [
    {
        instrumentId: "instrument-001",
        issuerName: "Alpha Holdings",
        rating: "AA-",
        outlook: "stable",
        agency: "Showcase Ratings",
        updatedAt: "2026-12-16T15:59:00.000Z",
    },
    {
        instrumentId: "instrument-002",
        issuerName: "Beta Energy",
        rating: "BBB+",
        outlook: "positive",
        agency: "Showcase Ratings",
        updatedAt: "2026-12-16T15:59:00.000Z",
    },
    {
        instrumentId: "instrument-003",
        issuerName: "Gamma Fixed Income Fund",
        rating: "A",
        outlook: "stable",
        agency: "Showcase Ratings",
        updatedAt: "2026-12-16T15:59:00.000Z",
    },
];

export function createMockCreditRatings(): readonly CreditRating[] {
    return MOCK_CREDIT_RATINGS.map((rating) => ({ ...rating }));
}
