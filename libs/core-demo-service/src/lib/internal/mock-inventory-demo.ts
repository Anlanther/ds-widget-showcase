import type { InventoryAlbum, InventoryStatus } from "../demo-data.types";

interface InventorySeed {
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
}

const INVENTORY_SEEDS: readonly InventorySeed[] = [
    {
        id: "album-dreams-of-you",
        product: "Dreams of You",
        artist: "David Nearing",
        category: "Soft Rock",
        year: "1978",
        status: "active",
        available: 8,
        incoming: 20,
        price: 32,
        sold: 18,
        priceIncrease: 5,
    },
    {
        id: "album-blue-skies",
        product: "Blue Skies",
        artist: "Maya Allen",
        category: "Pop",
        year: "2022",
        status: "outOfStock",
        available: 0,
        incoming: 0,
        price: 25,
        sold: 12,
        priceIncrease: 10,
    },
    {
        id: "album-heaven",
        product: "Heaven",
        artist: "Velvet Wave",
        category: "Synth-pop",
        year: "1989",
        status: "active",
        available: 10,
        incoming: 5,
        price: 20,
        sold: 5,
        priceIncrease: 10,
    },
    {
        id: "album-midnight-sun",
        product: "Midnight Sun",
        artist: "Northern Lights",
        category: "Ambient",
        year: "2015",
        status: "paused",
        available: 4,
        incoming: 12,
        price: 28,
        sold: 9,
        priceIncrease: 3,
    },
    {
        id: "album-electric-dawn",
        product: "Electric Dawn",
        artist: "The Voltage",
        category: "Rock",
        year: "1984",
        status: "active",
        available: 15,
        incoming: 0,
        price: 22,
        sold: 31,
        priceIncrease: 8,
    },
    {
        id: "album-river-stone",
        product: "River Stone",
        artist: "Amber Fields",
        category: "Folk",
        year: "2008",
        status: "active",
        available: 6,
        incoming: 10,
        price: 18,
        sold: 7,
        priceIncrease: 2,
    },
    {
        id: "album-echoes",
        product: "Echoes",
        artist: "Mira Sol",
        category: "Electronic",
        year: "2021",
        status: "outOfStock",
        available: 0,
        incoming: 8,
        price: 30,
        sold: 14,
        priceIncrease: 12,
    },
    {
        id: "album-golden-hour",
        product: "Golden Hour",
        artist: "The Cartographers",
        category: "Indie",
        year: "2019",
        status: "active",
        available: 12,
        incoming: 4,
        price: 26,
        sold: 22,
        priceIncrease: 6,
    },
];

function createVariants(
    seed: InventorySeed,
): readonly {
    readonly title: string;
    readonly available: number;
    readonly format: string;
    readonly label: string;
    readonly country: string;
    readonly cat: string;
    readonly year: string;
}[] {
    const half = Math.max(1, Math.floor(seed.available / 2));
    return [
        {
            title: seed.product,
            available: seed.available,
            format: "LP, Album, Reissue",
            label: "Amberline Records",
            country: "Worldwide",
            cat: `ARL${seed.year}-01`,
            year: seed.year,
        },
        {
            title: seed.product,
            available: half,
            format: "CD, Album, Remastered",
            label: "Amberline Records",
            country: "Europe",
            cat: `ARCD-${seed.year}`,
            year: seed.year,
        },
    ];
}

export function createMockInventoryAlbums(): readonly InventoryAlbum[] {
    return INVENTORY_SEEDS.map((seed) => {
        const variantDetails = createVariants(seed);
        return {
            ...seed,
            variants: variantDetails.length,
            variantDetails,
        };
    });
}
