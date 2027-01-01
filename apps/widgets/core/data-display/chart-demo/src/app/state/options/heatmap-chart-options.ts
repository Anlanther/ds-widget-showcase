import type { OrderActivityCell } from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";
import {
    CHART_DEMO_ACTIVITY_SESSIONS,
    CHART_DEMO_ACTIVITY_SESSION_LABELS,
    CHART_DEMO_ACTIVITY_WEEKDAYS,
    CHART_DEMO_ACTIVITY_WEEKDAY_LABELS,
} from "../../constants/chart-demo.constants";
import type { BuildChartDemoOptionsOptions } from "../../models/chart-demo.model";
import { subtitleWithContext } from "../../utils/chart-demo-context.utils";
import { orderActivityPoints } from "../../utils/chart-demo-data.utils";
import { seriesInteraction } from "../../utils/chart-demo-series.utils";

export function buildHeatmapChartOptions(
    activity: readonly OrderActivityCell[],
    options: BuildChartDemoOptionsOptions,
): WkChartOptions {
    return {
        title: { text: "Order activity" },
        subtitle: {
            text: subtitleWithContext(
                "Orders by weekday and session",
                options.context,
            ),
        },
        accessibility: {
            description:
                "Heatmap showing order counts by weekday and trading session.",
        },
        xAxis: {
            categories: CHART_DEMO_ACTIVITY_WEEKDAYS.map(
                (weekday) => CHART_DEMO_ACTIVITY_WEEKDAY_LABELS[weekday],
            ),
            title: { text: "Day" },
        },
        yAxis: {
            categories: CHART_DEMO_ACTIVITY_SESSIONS.map(
                (session) => CHART_DEMO_ACTIVITY_SESSION_LABELS[session],
            ),
            title: { text: "Session" },
        },
        colorAxis: {
            min: 0,
        },
        series: [
            {
                id: "order-activity",
                type: "heatmap",
                name: "Orders",
                data: orderActivityPoints(activity),
            },
        ],
        plotOptions: {
            series: seriesInteraction(options.onPointSelect),
        },
    };
}
