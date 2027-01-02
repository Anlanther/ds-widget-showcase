import type { FinancePosition, FinanceInstrumentType } from "../demo-data.types";

interface FinanceSeed {
    readonly ticker: string;
    readonly name: string;
    readonly instrument: FinanceInstrumentType;
    readonly quantity: number;
    readonly purchaseDate: string;
    readonly purchasePrice: number;
    readonly price: number;
}

const FINANCE_SEEDS: readonly FinanceSeed[] = [
    {
        ticker: "US10Y",
        name: "U.S. Treasury 10-Year Bond",
        instrument: "Bond",
        quantity: 1000,
        purchaseDate: "2023-06-01",
        purchasePrice: 100,
        price: 102.5,
    },
    {
        ticker: "CAD30Y",
        name: "Canada 30-Year Government Bond",
        instrument: "Bond",
        quantity: 550,
        purchaseDate: "2023-06-10",
        purchasePrice: 96,
        price: 97,
    },
    {
        ticker: "MUB",
        name: "iShares National Muni Bond ETF",
        instrument: "ETF",
        quantity: 75,
        purchaseDate: "2023-06-11",
        purchasePrice: 115,
        price: 116,
    },
    {
        ticker: "BTC-USD",
        name: "Bitcoin",
        instrument: "Crypto",
        quantity: 200,
        purchaseDate: "2023-06-15",
        purchasePrice: 30000,
        price: 29000,
    },
    {
        ticker: "T",
        name: "AT&T Inc.",
        instrument: "Stock",
        quantity: 100,
        purchaseDate: "2023-06-15",
        purchasePrice: 20,
        price: 21.5,
    },
    {
        ticker: "FRN2027",
        name: "France Government Bond 2027",
        instrument: "Bond",
        quantity: 400,
        purchaseDate: "2023-06-15",
        purchasePrice: 102,
        price: 103,
    },
    {
        ticker: "ADI",
        name: "Analog Devices, Inc.",
        instrument: "Stock",
        quantity: 30,
        purchaseDate: "2023-06-17",
        purchasePrice: 160,
        price: 165,
    },
    {
        ticker: "AIG",
        name: "American International Group",
        instrument: "Stock",
        quantity: 80,
        purchaseDate: "2023-06-18",
        purchasePrice: 52,
        price: 53,
    },
    {
        ticker: "DAL",
        name: "Delta Air Lines Inc",
        instrument: "Stock",
        quantity: 70,
        purchaseDate: "2023-06-18",
        purchasePrice: 44,
        price: 46.25,
    },
    {
        ticker: "GLD",
        name: "SPDR Gold Shares",
        instrument: "ETF",
        quantity: 60,
        purchaseDate: "2023-06-20",
        purchasePrice: 178,
        price: 181.4,
    },
    {
        ticker: "GBTC",
        name: "Grayscale Bitcoin Trust",
        instrument: "Crypto",
        quantity: 120,
        purchaseDate: "2023-06-21",
        purchasePrice: 24,
        price: 25.1,
    },
    {
        ticker: "NVDA",
        name: "NVIDIA Corporation",
        instrument: "Stock",
        quantity: 45,
        purchaseDate: "2023-06-22",
        purchasePrice: 410,
        price: 448.9,
    },
];

function createTimeline(price: number, seedIndex: number): readonly number[] {
    const points: number[] = [];
    let value = price * 0.88;
    for (let index = 0; index < 24; index += 1) {
        const wave = Math.sin(seedIndex * 1.7 + index * 0.55) * 0.045;
        const drift = ((index % 5) - 2) * 0.004;
        value = Math.max(0.5, value * (1 + wave + drift));
        points.push(Number(value.toFixed(2)));
    }
    points[points.length - 1] = Number(price.toFixed(2));
    return points;
}

export function createMockFinancePositions(): readonly FinancePosition[] {
    return FINANCE_SEEDS.map((seed, index) => ({
        ...seed,
        timeline: createTimeline(seed.price, index),
    }));
}
