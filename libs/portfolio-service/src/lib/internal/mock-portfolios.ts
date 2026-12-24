import type { PortfolioExposure } from "../portfolio-service.types";

const MOCK_EXPOSURES: readonly PortfolioExposure[] = [
    {
        instrumentId: "instrument-001",
        instrumentName: "Alpha Holdings",
        portfolioName: "Core Equity Model",
        marketValue: 1240000,
        weightPercent: 2.4,
        currency: "USD",
        updatedAt: "2026-12-16T15:59:00.000Z",
    },
    {
        instrumentId: "instrument-002",
        instrumentName: "Beta Energy",
        portfolioName: "Core Equity Model",
        marketValue: 610000,
        weightPercent: 1.1,
        currency: "USD",
        updatedAt: "2026-12-16T15:59:00.000Z",
    },
    {
        instrumentId: "instrument-003",
        instrumentName: "Gamma Fixed Income Fund",
        portfolioName: "Balanced Income Model",
        marketValue: 430000,
        weightPercent: 0.8,
        currency: "USD",
        updatedAt: "2026-12-16T15:59:00.000Z",
    },
];

export function createMockExposures(): readonly PortfolioExposure[] {
    return MOCK_EXPOSURES.map((exposure) => ({ ...exposure }));
}
