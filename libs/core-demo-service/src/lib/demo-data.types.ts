export interface CoreDemoQueryOptions {
    readonly simulateFailure?: boolean;
}

export type FinanceInstrumentType = "Bond" | "ETF" | "Stock" | "Crypto";

export interface FinancePosition {
    readonly ticker: string;
    readonly name: string;
    readonly instrument: FinanceInstrumentType;
    readonly quantity: number;
    readonly purchaseDate: string;
    readonly purchasePrice: number;
    readonly price: number;
    readonly timeline: readonly number[];
}

export type EmploymentType = "Permanent" | "Contract";

export type PaymentMethod = "Cash" | "Check" | "Bank Transfer";

export type PaymentStatus = "paid" | "pending";

export type EmployeeDepartment =
    | "executiveManagement"
    | "legal"
    | "design"
    | "engineering"
    | "product"
    | "customerSupport";

export interface Employee {
    readonly employeeId: number;
    readonly orgHierarchy: readonly string[];
    readonly contact: string;
    readonly jobTitle: string;
    readonly employmentType: EmploymentType;
    readonly department: EmployeeDepartment;
    readonly location: string;
    readonly joinDate: string;
    readonly basicMonthlySalary: number;
    readonly currency: string;
    readonly paymentMethod: PaymentMethod;
    readonly paymentStatus: PaymentStatus;
}

export type InventoryStatus = "active" | "paused" | "outOfStock";

export interface InventoryVariant {
    readonly title: string;
    readonly available: number;
    readonly format: string;
    readonly label: string;
    readonly country: string;
    readonly cat: string;
    readonly year: string;
}

export interface InventoryAlbum {
    readonly id: string;
    readonly product: string;
    readonly artist: string;
    readonly category: string;
    readonly year: string;
    readonly status: InventoryStatus;
    readonly available: number;
    readonly incoming: number;
    readonly price: number;
    readonly sold: number;
    readonly priceIncrease: number;
    readonly variants: number;
    readonly variantDetails: readonly InventoryVariant[];
}

export const PERFORMANCE_MONTHS = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
] as const;

export type PerformanceMonth = (typeof PERFORMANCE_MONTHS)[number];

export const PERFORMANCE_DEFAULT_COLUMN_COUNT = 22;

export type PerformanceExtraDataType =
    | "number"
    | "currency"
    | "percent"
    | "text"
    | "rating";

export interface PerformanceExtraColumn {
    readonly key: string;
    readonly header: string;
    readonly group: string;
    readonly dataType: PerformanceExtraDataType;
}

const PERFORMANCE_EXTRA_GROUPS: readonly {
    readonly group: string;
    readonly headers: readonly string[];
    readonly dataTypes: readonly PerformanceExtraDataType[];
}[] = [
    {
        group: "Performance",
        headers: [
            "Win Rate",
            "Avg Score",
            "Best Score",
            "Matches Played",
            "Hours Played",
            "XP Points",
            "Level",
            "Accuracy",
            "Win Streak",
            "Rank Points",
            "Season Rating",
            "Streak Bonus",
        ],
        dataTypes: ["percent", "number"],
    },
    {
        group: "Tournaments",
        headers: [
            "Tournaments Entered",
            "Tournaments Won",
            "Runner Up Finishes",
            "Prize Money",
            "Best Finish",
            "Entry Fees",
            "Forfeits",
            "Disqualifications",
            "Podium Finishes",
            "Qualifiers Passed",
            "Seeding",
            "Travel Grants",
        ],
        dataTypes: ["number", "currency"],
    },
    {
        group: "Social",
        headers: [
            "Friends",
            "Followers",
            "Posts",
            "Achievements",
            "Reputation",
            "Community Rating",
            "Mentions",
            "Reviews",
            "Referrals",
            "Forum Posts",
            "Stream Hours",
            "Clips Shared",
        ],
        dataTypes: ["number", "rating"],
    },
    {
        group: "Financial",
        headers: [
            "Equipment Cost",
            "Travel Expenses",
            "Sponsorship",
            "Net Profit",
            "Tax Paid",
            "Insurance Cost",
            "Coaching Fees",
            "Subscription Cost",
            "Prize Share",
            "Bonus Income",
            "Merch Sales",
            "Savings",
        ],
        dataTypes: ["currency", "number"],
    },
    {
        group: "Game Details",
        headers: [
            "Difficulty",
            "Team Name",
            "Role",
            "Strategy",
            "Controller Type",
            "Division",
            "Platform",
            "Status",
            "Playstyle",
            "Main Game",
            "Favorite Map",
            "Voice Chat",
        ],
        dataTypes: ["text", "number"],
    },
    {
        group: "Training",
        headers: [
            "Training Hours",
            "Sessions Completed",
            "Drills Passed",
            "Coaching Score",
            "Fitness Level",
            "Reaction Time",
            "Training Cost",
            "Improvement Rate",
            "Focus Minutes",
            "Recovery Days",
            "Sleep Score",
            "Nutrition Score",
        ],
        dataTypes: ["number", "percent"],
    },
    {
        group: "Equipment",
        headers: [
            "Setup Cost",
            "Monitor Size",
            "Peripherals Cost",
            "Upgrades",
            "Tier",
            "Region",
            "Chair Cost",
            "Headset Cost",
            "Mouse Cost",
            "Keyboard Cost",
            "Desk Cost",
            "Cable Cost",
        ],
        dataTypes: ["currency", "number", "text"],
    },
    {
        group: "Miscellaneous",
        headers: [
            "Penalties",
            "Bonus Points",
            "Referrals",
            "Complaints",
            "Awards",
            "Loyalty Points",
            "Event Attendance",
            "Feedback Score",
            "Warnings",
            "Timeouts",
            "Breaks Taken",
            "Community Votes",
        ],
        dataTypes: ["number", "percent"],
    },
];

export const PERFORMANCE_EXTRA_COLUMNS: readonly PerformanceExtraColumn[] =
    PERFORMANCE_EXTRA_GROUPS.flatMap((group, groupIndex) =>
        group.headers.map((header, headerIndex) => ({
            key: `col${PERFORMANCE_DEFAULT_COLUMN_COUNT + groupIndex * group.headers.length + headerIndex}`,
            header,
            group: group.group,
            dataType:
                group.dataTypes[
                    (groupIndex + headerIndex) % group.dataTypes.length
                ],
        })),
    );

export interface PerformanceGame {
    readonly name: string;
    readonly bought: boolean;
}

export interface PerformanceRow {
    readonly id: string;
    readonly name: string;
    readonly language: string;
    readonly country: string;
    readonly game: PerformanceGame;
    readonly bankBalance: number;
    readonly rating: number;
    readonly totalWinnings: number;
    readonly [key: string]:
        | string
        | number
        | boolean
        | PerformanceGame
        | undefined;
}

export interface PerformanceQuery {
    readonly rowCount: number;
    readonly columnCount: number;
}
