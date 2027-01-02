import type { CoreDemoChartConfig } from "../core-demo-service.types";

const REVENUE_LINE_CONFIG: CoreDemoChartConfig = {
    id: "revenue-line",
    name: "Revenue line",
    title: "Quarterly revenue",
    subtitle: "Recurring and services revenue",
    description:
        "Line chart comparing quarterly recurring and services revenue in millions of USD.",
    chartType: "line",
    categories: ["Q1", "Q2", "Q3", "Q4"],
    xAxis: { title: "Quarter", type: "category" },
    yAxis: { title: "USD millions", valueFormat: "{value}M" },
    legend: true,
    dataLabels: false,
    tooltip: { shared: true, valuePrefix: "$", valueSuffix: "M" },
    series: [
        {
            id: "recurring",
            name: "Recurring",
            type: "line",
            data: [42, 48, 53, 61],
        },
        {
            id: "services",
            name: "Services",
            type: "line",
            data: [18, 22, 25, 29],
        },
    ],
};

const REGIONAL_BAR_CONFIG: CoreDemoChartConfig = {
    id: "regional-bar",
    name: "Regional bar",
    title: "Regional sales",
    subtitle: "Top regions by annual revenue",
    description:
        "Horizontal bar chart ranking annual sales across five regions.",
    chartType: "bar",
    categories: [
        "North America",
        "Europe",
        "Asia Pacific",
        "Latin America",
        "Middle East",
    ],
    xAxis: { title: "Region", type: "category" },
    yAxis: { title: "USD millions", valueFormat: "{value}M" },
    legend: false,
    dataLabels: true,
    tooltip: { shared: false, valuePrefix: "$", valueSuffix: "M" },
    series: [
        {
            id: "sales",
            name: "Sales",
            type: "bar",
            data: [128, 96, 142, 54, 38],
        },
    ],
};

const ALLOCATION_PIE_CONFIG: CoreDemoChartConfig = {
    id: "allocation-pie",
    name: "Allocation pie",
    title: "Portfolio allocation",
    subtitle: "By asset class",
    description:
        "Donut chart showing portfolio allocation percentages across four asset classes.",
    chartType: "pie",
    legend: true,
    dataLabels: false,
    tooltip: { shared: false, valueSuffix: "%" },
    series: [
        {
            id: "allocation",
            name: "Allocation",
            type: "pie",
            innerSize: "55%",
            showInLegend: true,
            data: [
                { name: "Equities", y: 48 },
                { name: "Fixed income", y: 26 },
                { name: "Alternatives", y: 14 },
                { name: "Cash", y: 12 },
            ],
        },
    ],
};

const RISK_SCATTER_CONFIG: CoreDemoChartConfig = {
    id: "risk-scatter",
    name: "Risk scatter",
    title: "Risk versus return",
    subtitle: "Volatility and annual return by asset",
    description:
        "Scatter chart comparing equities and fixed income assets by volatility and annual return.",
    chartType: "scatter",
    xAxis: { title: "Volatility (%)", type: "linear" },
    yAxis: { title: "Annual return (%)", valueFormat: "{value}%" },
    legend: true,
    dataLabels: false,
    tooltip: { shared: false, valueSuffix: "%" },
    series: [
        {
            id: "equities",
            name: "Equities",
            type: "scatter",
            data: [
                { x: 11.5, y: 8.2, name: "ACME" },
                { x: 14.2, y: 10.4, name: "Orbit" },
                { x: 18.6, y: 12.1, name: "Nova" },
                { x: 22.4, y: 9.3, name: "Pulse" },
                { x: 16.8, y: 14.6, name: "Vertex" },
            ],
        },
        {
            id: "fixed-income",
            name: "Fixed income",
            type: "scatter",
            data: [
                { x: 3.2, y: 4.1, name: "Sovereigns" },
                { x: 5.4, y: 5.3, name: "Investment grade" },
                { x: 7.8, y: 6.2, name: "High yield" },
                { x: 9.1, y: 5.8, name: "Emerging debt" },
            ],
        },
    ],
};

const TRAFFIC_AREA_CONFIG: CoreDemoChartConfig = {
    id: "traffic-area",
    name: "Traffic area",
    title: "Website traffic",
    subtitle: "Monthly sessions by channel",
    description:
        "Stacked area chart showing monthly website sessions from organic, paid, and referral channels.",
    chartType: "area",
    categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    xAxis: { title: "Month", type: "category" },
    yAxis: { title: "Sessions", allowDecimals: false },
    legend: true,
    dataLabels: false,
    tooltip: { shared: true, valueSuffix: " sessions" },
    series: [
        {
            id: "organic",
            name: "Organic",
            type: "area",
            stack: "sessions",
            data: [32, 36, 41, 45, 52, 58],
        },
        {
            id: "paid",
            name: "Paid",
            type: "area",
            stack: "sessions",
            data: [12, 14, 16, 18, 21, 24],
        },
        {
            id: "referral",
            name: "Referral",
            type: "area",
            stack: "sessions",
            data: [6, 7, 9, 10, 12, 13],
        },
    ],
};

const CHART_CONFIGS: readonly CoreDemoChartConfig[] = [
    REVENUE_LINE_CONFIG,
    REGIONAL_BAR_CONFIG,
    ALLOCATION_PIE_CONFIG,
    RISK_SCATTER_CONFIG,
    TRAFFIC_AREA_CONFIG,
];

function cloneSerializable<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

export function pickRandomChartConfig(): CoreDemoChartConfig {
    const index = Math.floor(Math.random() * CHART_CONFIGS.length);
    return cloneSerializable(CHART_CONFIGS[index]);
}
