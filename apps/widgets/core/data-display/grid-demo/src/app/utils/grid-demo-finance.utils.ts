import type { FinancePosition } from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";

export const GRID_DEMO_FINANCE_UPDATE_INTERVAL_MS = 5000;

export function createFinanceChartOptions(
    positions: readonly FinancePosition[],
): WkChartOptions {
    const visible = positions.slice(0, 12);
    return {
        chart: {
            type: "column",
        },
        title: {
            text: "Portfolio total value",
        },
        xAxis: {
            categories: visible.map((position) => position.ticker),
            title: { text: "Ticker" },
        },
        yAxis: {
            title: { text: "Total value" },
        },
        legend: { enabled: false },
        accessibility: {
            description:
                "Column chart of total position value by ticker for the loaded finance demo positions.",
        },
        series: [
            {
                type: "column",
                name: "Total value",
                data: visible.map((position) =>
                    Number((position.quantity * position.price).toFixed(2)),
                ),
            },
        ],
    };
}

export function tickFinancePositions(
    positions: readonly FinancePosition[],
    random: () => number = Math.random,
): FinancePosition[] {
    return positions.map((position) => {
        if (random() >= 0.1) {
            return position;
        }
        const percentageChange = (random() * 20) / 100;
        const change =
            random() > 0.5 ? 1 - percentageChange : 1 + percentageChange;
        const price =
            position.price < 10 ? position.price * change : random() * 40 + 10;
        const nextPrice = Number(price.toFixed(2));
        const timeline = [...position.timeline.slice(1), nextPrice];
        return {
            ...position,
            price: nextPrice,
            timeline,
        };
    });
}
