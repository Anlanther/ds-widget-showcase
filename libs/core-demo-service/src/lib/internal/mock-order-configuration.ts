import type {
    OrderAccount,
    OrderAllocationTargetNode,
} from "../core-demo-service.types";

const ORDER_ACCOUNTS: readonly OrderAccount[] = [
    {
        id: "acc-treasury",
        label: "Treasury",
        currency: "USD",
        buyingPower: 2_500_000,
        maxOrderValue: 1_500_000,
    },
    {
        id: "acc-trading",
        label: "Trading Desk",
        currency: "USD",
        buyingPower: 5_000_000,
        maxOrderValue: 3_000_000,
    },
    {
        id: "acc-income",
        label: "Income Fund",
        currency: "USD",
        buyingPower: 3_200_000,
        maxOrderValue: 2_000_000,
    },
    {
        id: "acc-growth",
        label: "Growth Fund",
        currency: "USD",
        buyingPower: 4_000_000,
        maxOrderValue: 2_500_000,
    },
    {
        id: "acc-fx",
        label: "FX Desk",
        currency: "USD",
        buyingPower: 6_000_000,
        maxOrderValue: 4_000_000,
    },
];

const ALLOCATION_TARGETS: readonly OrderAllocationTargetNode[] = [
    {
        id: "acc-treasury",
        label: "Treasury",
        children: [
            { id: "acc-treasury-core", label: "Core liquidity" },
            { id: "acc-treasury-short", label: "Short-term" },
        ],
    },
    {
        id: "acc-trading",
        label: "Trading Desk",
        children: [
            { id: "acc-trading-equities", label: "Equities" },
            { id: "acc-trading-options", label: "Options" },
        ],
    },
    {
        id: "acc-income",
        label: "Income Fund",
        children: [
            { id: "acc-income-government", label: "Government" },
            { id: "acc-income-credit", label: "Credit" },
        ],
    },
    {
        id: "acc-growth",
        label: "Growth Fund",
        children: [
            { id: "acc-growth-public", label: "Public markets" },
            { id: "acc-growth-private", label: "Private markets" },
        ],
    },
    {
        id: "acc-fx",
        label: "FX Desk",
        children: [
            { id: "acc-fx-spot", label: "Spot" },
            { id: "acc-fx-forward", label: "Forward" },
        ],
    },
];

function cloneAllocationNode(
    node: OrderAllocationTargetNode,
): OrderAllocationTargetNode {
    return {
        ...node,
        ...(node.children
            ? { children: node.children.map(cloneAllocationNode) }
            : {}),
    };
}

export function createMockOrderAccounts(): readonly OrderAccount[] {
    return ORDER_ACCOUNTS.map((account) => ({ ...account }));
}

export function createMockAllocationTargets(): readonly OrderAllocationTargetNode[] {
    return ALLOCATION_TARGETS.map(cloneAllocationNode);
}
