import type {
    AccountRoutingProfile,
    VenueCapabilities,
} from "../core-demo-service.types";

const ROUTING_VENUES: Readonly<Record<string, string>> = {
    xnas: "Nasdaq",
    arca: "NYSE Arca",
    iex: "IEX",
    "bnd-rfq": "Bond RFQ",
    "fx-ecn": "FX ECN",
    "fx-rfq": "FX RFQ",
};

const ACCOUNT_ROUTING_PROFILES: Readonly<
    Record<string, AccountRoutingProfile>
> = {
    "acc-treasury": {
        accountId: "acc-treasury",
        defaultVenueId: "bnd-rfq",
        venues: [
            { id: "bnd-rfq", name: ROUTING_VENUES["bnd-rfq"] ?? "Bond RFQ" },
            { id: "xnas", name: ROUTING_VENUES["xnas"] ?? "Nasdaq" },
        ],
    },
    "acc-trading": {
        accountId: "acc-trading",
        defaultVenueId: "xnas",
        venues: [
            { id: "xnas", name: ROUTING_VENUES["xnas"] ?? "Nasdaq" },
            { id: "arca", name: ROUTING_VENUES["arca"] ?? "NYSE Arca" },
            { id: "iex", name: ROUTING_VENUES["iex"] ?? "IEX" },
        ],
    },
    "acc-income": {
        accountId: "acc-income",
        defaultVenueId: "bnd-rfq",
        venues: [
            { id: "bnd-rfq", name: ROUTING_VENUES["bnd-rfq"] ?? "Bond RFQ" },
            { id: "arca", name: ROUTING_VENUES["arca"] ?? "NYSE Arca" },
        ],
    },
    "acc-growth": {
        accountId: "acc-growth",
        defaultVenueId: "iex",
        venues: [
            { id: "iex", name: ROUTING_VENUES["iex"] ?? "IEX" },
            { id: "xnas", name: ROUTING_VENUES["xnas"] ?? "Nasdaq" },
            { id: "arca", name: ROUTING_VENUES["arca"] ?? "NYSE Arca" },
        ],
    },
    "acc-fx": {
        accountId: "acc-fx",
        defaultVenueId: "fx-ecn",
        venues: [
            { id: "fx-ecn", name: ROUTING_VENUES["fx-ecn"] ?? "FX ECN" },
            { id: "fx-rfq", name: ROUTING_VENUES["fx-rfq"] ?? "FX RFQ" },
        ],
    },
};

const VENUE_CAPABILITIES: Readonly<Record<string, VenueCapabilities>> = {
    xnas: {
        venueId: "xnas",
        venueName: ROUTING_VENUES["xnas"] ?? "Nasdaq",
        supportedOrderTypes: ["market", "limit", "stop"],
        supportsScheduled: true,
        cutOffTime: "16:00",
        minQuantity: 1,
        maxQuantity: 100_000,
        feeBps: 0.5,
        settlementDays: 1,
        requiresSettlementDate: true,
        referencePrice: 142.5,
    },
    arca: {
        venueId: "arca",
        venueName: ROUTING_VENUES["arca"] ?? "NYSE Arca",
        supportedOrderTypes: ["market", "limit"],
        supportsScheduled: false,
        cutOffTime: "16:00",
        minQuantity: 1,
        maxQuantity: 50_000,
        feeBps: 0.4,
        settlementDays: 1,
        requiresSettlementDate: true,
        referencePrice: 88.42,
    },
    iex: {
        venueId: "iex",
        venueName: ROUTING_VENUES["iex"] ?? "IEX",
        supportedOrderTypes: ["market", "limit", "stop"],
        supportsScheduled: true,
        cutOffTime: "15:30",
        minQuantity: 10,
        maxQuantity: 25_000,
        feeBps: 0.3,
        settlementDays: 1,
        requiresSettlementDate: false,
        referencePrice: 24.79,
    },
    "bnd-rfq": {
        venueId: "bnd-rfq",
        venueName: ROUTING_VENUES["bnd-rfq"] ?? "Bond RFQ",
        supportedOrderTypes: ["limit", "stop"],
        supportsScheduled: true,
        cutOffTime: "15:00",
        minQuantity: 1_000,
        maxQuantity: 500_000,
        feeBps: 0.2,
        settlementDays: 2,
        requiresSettlementDate: true,
        referencePrice: 98.72,
    },
    "fx-ecn": {
        venueId: "fx-ecn",
        venueName: ROUTING_VENUES["fx-ecn"] ?? "FX ECN",
        supportedOrderTypes: ["market", "limit"],
        supportsScheduled: true,
        cutOffTime: "17:00",
        minQuantity: 1_000,
        maxQuantity: 1_000_000,
        feeBps: 0.1,
        settlementDays: 2,
        requiresSettlementDate: true,
        referencePrice: 1.0925,
    },
    "fx-rfq": {
        venueId: "fx-rfq",
        venueName: ROUTING_VENUES["fx-rfq"] ?? "FX RFQ",
        supportedOrderTypes: ["limit", "stop"],
        supportsScheduled: false,
        cutOffTime: "16:00",
        minQuantity: 10_000,
        maxQuantity: 500_000,
        feeBps: 0.15,
        settlementDays: 2,
        requiresSettlementDate: false,
        referencePrice: 1.09,
    },
};

function cloneProfile(profile: AccountRoutingProfile): AccountRoutingProfile {
    return {
        ...profile,
        venues: profile.venues.map((venue) => ({ ...venue })),
    };
}

function cloneCapabilities(
    capabilities: VenueCapabilities,
): VenueCapabilities {
    return {
        ...capabilities,
        supportedOrderTypes: [...capabilities.supportedOrderTypes],
    };
}

export function findMockRoutingProfile(
    accountId: string,
): AccountRoutingProfile | undefined {
    const profile = ACCOUNT_ROUTING_PROFILES[accountId];
    return profile ? cloneProfile(profile) : undefined;
}

export function findMockVenueCapabilities(
    venueId: string,
): VenueCapabilities | undefined {
    const capabilities = VENUE_CAPABILITIES[venueId];
    return capabilities ? cloneCapabilities(capabilities) : undefined;
}

export function createMockAccountRoutingProfiles(): readonly AccountRoutingProfile[] {
    return Object.values(ACCOUNT_ROUTING_PROFILES).map(cloneProfile);
}

export function createMockVenueCapabilities(): readonly VenueCapabilities[] {
    return Object.values(VENUE_CAPABILITIES).map(cloneCapabilities);
}
