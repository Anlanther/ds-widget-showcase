import type { Order } from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";
import type { BuildChartDemoOptionsOptions } from "../../models/chart-demo.model";
import { subtitleWithContext } from "../../utils/chart-demo-context.utils";
import { orderFillRate } from "../../utils/chart-demo-data.utils";
import { seriesInteraction } from "../../utils/chart-demo-series.utils";

export function buildGaugeChartOptions(
    orders: readonly Order[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    return {
        title: { text: "Order fill rate" },
        subtitle: {
            text: subtitleWithContext(
                "Filled quantity as a share of total quantity",
                options.context,
            ),
        },
        accessibility: {
            description:
                "Gauge chart showing the percentage of ordered quantity that has been filled.",
        },
        yAxis: {
            min: 0,
            max: 100,
            title: { text: "Filled" },
            labels: { format: "{value}%" },
            tickPositions: [0, 25, 50, 75, 100],
        },
        legend: { enabled: false },
        tooltip: { valueSuffix: "%" },
        series: [
            {
                id: "fill-rate",
                type: "gauge",
                name: "Fill rate",
                data: [
                    {
                        id: "fill-rate",
                        name: "Orders filled",
                        y: orderFillRate(orders),
                    },
                ],
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
            gauge: {
                dataLabels: { format: "{value}%" },
            },
        },
    };
}
