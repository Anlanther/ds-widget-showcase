import {
    CORE_DEMO_CONFIG_CHART_ENDPOINT,
    type CoreDemoChartConfig,
} from "@core-demo-service/core-demo-service";
import {
    InteropMessageType,
    type InteropMessageEnvelope,
} from "@interop/interop";

export const CONFIG_CHART_ENDPOINT_MESSAGE: InteropMessageEnvelope = {
    type: InteropMessageType.ConfigEndpoint,
    payload: { url: CORE_DEMO_CONFIG_CHART_ENDPOINT },
    sender: {
        appId: "core-dashboard",
        workspaceId: "config-demos",
        widgetId: "core-filter-1",
    },
    sentAt: 1765900740000,
};

export const CONFIG_CHART_FIXTURE: CoreDemoChartConfig = {
    id: "revenue-line",
    name: "Revenue line",
    title: "Quarterly revenue",
    subtitle: "Recurring and services revenue",
    description: "Line chart of quarterly revenue by stream.",
    chartType: "line",
    categories: ["Q1", "Q2", "Q3", "Q4"],
    legend: true,
    dataLabels: false,
    xAxis: { title: "Quarter", type: "category" },
    yAxis: { title: "Revenue", type: "linear", valueFormat: "{value}M" },
    tooltip: { shared: true, valuePrefix: "$", valueSuffix: "M" },
    series: [
        {
            id: "recurring",
            name: "Recurring",
            type: "line",
            data: [12, 14, 16, 18],
        },
        {
            id: "services",
            name: "Services",
            type: "line",
            data: [4, 5, 6, 7],
        },
    ],
};
