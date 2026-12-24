export interface PortfolioExposure {
    readonly instrumentId: string;
    readonly instrumentName: string;
    readonly portfolioName: string;
    readonly marketValue: number;
    readonly weightPercent: number;
    readonly currency: string;
    readonly updatedAt: string;
}
