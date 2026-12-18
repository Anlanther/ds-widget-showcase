export type InstrumentType =
    | "equity"
    | "etf"
    | "bond"
    | "fund"
    | "option"
    | "future"
    | "fx";

export type AssetClass =
    | "equities"
    | "fixedIncome"
    | "multiAsset"
    | "derivatives"
    | "cash";

export type InstrumentStatus = "active" | "halted" | "delisted";

export interface Instrument {
    readonly id: string;
    readonly symbol: string;
    readonly name: string;
    readonly type: InstrumentType;
    readonly assetClass: AssetClass;
    readonly currency: string;
    readonly exchange: string;
    readonly isin: string | null;
    readonly status: InstrumentStatus;
    readonly lotSize: number;
    readonly tickSize: number;
    readonly sector: string | null;
    readonly updatedAt: string;
}

export interface InstrumentQuote {
    readonly instrumentId: string;
    readonly symbol: string;
    readonly currency: string;
    readonly bid: number;
    readonly ask: number;
    readonly last: number;
    readonly previousClose: number;
    readonly change: number;
    readonly changePercent: number;
    readonly volume: number;
    readonly timestamp: string;
}

export interface InstrumentQuery {
    readonly search?: string;
    readonly type?: InstrumentType;
    readonly assetClass?: AssetClass;
    readonly currency?: string;
    readonly exchange?: string;
    readonly status?: InstrumentStatus;
}
