export type CreditOutlook = "positive" | "stable" | "negative";

export interface CreditRating {
    readonly instrumentId: string;
    readonly issuerName: string;
    readonly rating: string;
    readonly outlook: CreditOutlook;
    readonly agency: string;
    readonly updatedAt: string;
}
