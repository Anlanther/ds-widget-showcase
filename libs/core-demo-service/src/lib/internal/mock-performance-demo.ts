import {
    PERFORMANCE_DEFAULT_COLUMN_COUNT,
    PERFORMANCE_EXTRA_COLUMNS,
    PERFORMANCE_MONTHS,
    type PerformanceQuery,
    type PerformanceRow,
} from "../demo-data.types";

const FIRST_NAMES = [
    "Alex",
    "Jordan",
    "Taylor",
    "Morgan",
    "Casey",
    "Riley",
    "Jamie",
    "Avery",
    "Parker",
    "Quinn",
    "Rowan",
    "Skyler",
    "Dani",
    "Emery",
    "Finley",
    "Harper",
    "Indigo",
    "Kai",
    "Logan",
    "Marlow",
];

const LAST_NAMES = [
    "Anderson",
    "Bailey",
    "Carter",
    "Dawson",
    "Ellis",
    "Foster",
    "Grant",
    "Hayes",
    "Ingram",
    "Jensen",
    "Keller",
    "Lawson",
    "Morgan",
    "Nolan",
    "Owen",
    "Parker",
    "Quinlan",
    "Reed",
    "Sawyer",
    "Turner",
];

const COUNTRIES = [
    { country: "France", language: "French" },
    { country: "Germany", language: "German" },
    { country: "Ireland", language: "English" },
    { country: "Italy", language: "Italian" },
    { country: "Norway", language: "Norwegian" },
    { country: "Portugal", language: "Portuguese" },
    { country: "Spain", language: "Spanish" },
    { country: "Sweden", language: "Swedish" },
    { country: "United Kingdom", language: "English" },
    { country: "Brazil", language: "Portuguese" },
];

const GAMES = [
    "Chess",
    "Backgammon",
    "Go",
    "Checkers",
    "Stratego",
    "Shogi",
    "Tantrix",
    "Kamisado",
    "Xiangqi",
    "Lost Cities",
    "Camelot",
    "Hex",
];

const TEXT_VALUES: Readonly<Record<string, readonly string[]>> = {
    Difficulty: ["Beginner", "Intermediate", "Advanced", "Expert", "Master"],
    "Team Name": [
        "Phoenix Rising",
        "Shadow Wolves",
        "Thunder Hawks",
        "Iron Bears",
        "Storm Riders",
        "Silver Foxes",
    ],
    Role: ["Attacker", "Defender", "Strategist", "Support", "Wildcard"],
    Strategy: [
        "Aggressive",
        "Defensive",
        "Balanced",
        "Counter-Attack",
        "Positional",
    ],
    "Controller Type": [
        "Keyboard",
        "Gamepad",
        "Touchscreen",
        "Joystick",
        "Custom",
    ],
    Division: ["Alpha", "Beta", "Gamma", "Delta", "Omega"],
    Platform: ["PC", "Console", "Mobile", "Tablet", "VR"],
    Status: ["Active", "Inactive", "Suspended", "Retired", "Probation"],
    Playstyle: ["Tactical", "Fast", "Patient", "Adaptive", "Creative"],
    "Main Game": ["Chess", "Go", "Stratego", "Shogi", "Hex"],
    "Favorite Map": ["Harbor", "Summit", "Desert", "Valley", "Citadel"],
    "Voice Chat": ["On", "Push to talk", "Off"],
    Tier: ["Bronze", "Silver", "Gold", "Platinum", "Diamond"],
    Region: ["North", "South", "East", "West", "Central"],
};

export interface PerformanceSeed {
    value: number;
}

export function createPerformanceSeed(): PerformanceSeed {
    return { value: 123456789 };
}

function pseudorandom(seed: PerformanceSeed): number {
    seed.value = (1103515245 * seed.value + 12345) % 4294967296;
    return seed.value / 4294967296;
}

function clampValue(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) {
        return min;
    }
    return Math.min(Math.max(Math.floor(value), min), max);
}

export function clampPerformanceQuery(query: PerformanceQuery): PerformanceQuery {
    return {
        rowCount: clampValue(query.rowCount, 1, 100_000),
        columnCount: clampValue(query.columnCount, 1, 100),
    };
}

export function createPerformanceRow(
    row: number,
    columnCount: number,
    seed: PerformanceSeed,
): PerformanceRow {
    const countryData = COUNTRIES[(row * 19) % COUNTRIES.length];
    const rowItem: Record<string, unknown> = {
        id: `performance-${row + 1}`,
        name: `${FIRST_NAMES[row % FIRST_NAMES.length]} ${LAST_NAMES[(row * 3) % LAST_NAMES.length]}`,
        language: countryData.language,
        country: countryData.country,
        game: {
            name: GAMES[(row * 13) % GAMES.length],
            bought: row % 2 === 0,
        },
        bankBalance: Math.round(pseudorandom(seed) * 100_000) - 3_000,
        rating: Math.round(pseudorandom(seed) * 5),
        totalWinnings: 0,
    };
    let totalWinnings = 0;
    for (const month of PERFORMANCE_MONTHS) {
        const value = Math.round(pseudorandom(seed) * 100_000) - 20;
        rowItem[month] = value;
        totalWinnings += value;
    }
    rowItem["totalWinnings"] = totalWinnings;

    for (
        let column = PERFORMANCE_DEFAULT_COLUMN_COUNT;
        column < columnCount;
        column += 1
    ) {
        const extra =
            PERFORMANCE_EXTRA_COLUMNS[
                (column - PERFORMANCE_DEFAULT_COLUMN_COUNT) %
                    PERFORMANCE_EXTRA_COLUMNS.length
            ];
        rowItem[extra.key] = createExtraValue(extra, row, seed);
    }
    return rowItem as PerformanceRow;
}

function createExtraValue(
    extra: (typeof PERFORMANCE_EXTRA_COLUMNS)[number],
    row: number,
    seed: PerformanceSeed,
): string | number {
    switch (extra.dataType) {
        case "currency":
            return Math.round(pseudorandom(seed) * 50_000) - 5_000;
        case "percent":
            return Math.round(pseudorandom(seed) * 1000) / 10;
        case "rating":
            return Math.round(pseudorandom(seed) * 5);
        case "text": {
            const values =
                TEXT_VALUES[extra.header] ?? ["Alpha", "Beta", "Gamma", "Delta"];
            return values[(row + extra.key.length) % values.length];
        }
        case "number":
        default:
            return Math.round(pseudorandom(seed) * 10_000);
    }
}

export function createMockPerformanceRows(
    query: PerformanceQuery,
): readonly PerformanceRow[] {
    const normalized = clampPerformanceQuery(query);
    const seed = createPerformanceSeed();
    const rows: PerformanceRow[] = [];
    for (let row = 0; row < normalized.rowCount; row += 1) {
        rows.push(createPerformanceRow(row, normalized.columnCount, seed));
    }
    return rows;
}
