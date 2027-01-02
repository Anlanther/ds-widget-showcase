import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkChart } from "./wk-chart";
import type { WkChartOptions } from "../theme/ds-chart-theme";

const chartInstance = fn().mockName("wk-chart.chartInstance");

const ordersOptions: WkChartOptions = {
    title: { text: "Orders per day" },
    subtitle: { text: "Mock widget data" },
    accessibility: {
        description: "Area chart showing orders placed per day.",
    },
    xAxis: {
        categories: ["10 Dec", "11 Dec", "12 Dec", "13 Dec", "14 Dec"],
    },
    yAxis: {
        title: { text: "Orders" },
    },
    series: [
        {
            id: "orders",
            type: "area",
            name: "Orders",
            data: [12, 18, 9, 24, 20],
        },
    ],
};

const meta: Meta<WkChart> = {
    title: "Widget Kit/Chart/Chart",
    component: WkChart,
    parameters: {
        docs: {
            description: {
                component: `\`wk-chart\` from \`@widget-kit/chart\` renders Highcharts with the shared design-system theme, palette, density, accessibility, credits, and lifecycle rules.

### When to use

- Use in widgets that need line, area, column, bar, pie, or scatter charts backed by shared theme and state behavior.
- Use when chart colors and typography must follow the global theme, color scheme, and density.

### When not to use

- Do not render Highcharts directly or add a second chart wrapper around this component.
- Do not build charts without a title or accessibility description.

### How to use

- Pass required \`options\` with domain data, titles, axes, and series; the component applies \`resolveChartOptions()\` automatically.
- Use \`loading\` to show the token-styled spinner overlay and defer chart creation, and listen to \`chartInstance\` for imperative chart actions or state controllers.
- Give the host a definite height so the chart can size and reflow correctly.

### Related

- libs/widget-kit/chart/docs/charts.md
- libs/widget-kit/chart/docs/charts-theming.md
- libs/widget-kit/chart/docs/charts-state.md`,
            },
        },
    },
    args: {
        options: ordersOptions,
        loading: false,
    },
    argTypes: {
        options: { control: "object" },
        loading: { control: "boolean" },
    },
    render: (args) => ({
        props: {
            ...args,
            onChartInstance: chartInstance,
        },
        moduleMetadata: { imports: [WkChart] },
        template: `
            <div style="height: 360px; padding: var(--ds-card-padding);">
                <wk-chart
                    [options]="options"
                    [loading]="loading"
                    (chartInstance)="onChartInstance($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkChart>;

export const Default: Story = {};

export const Loading: Story = {
    args: { loading: true },
};

export const NoData: Story = {
    args: {
        options: {
            title: { text: "Orders per day" },
            accessibility: {
                description: "Empty area chart showing the no data message.",
            },
            xAxis: { categories: [] },
            yAxis: { title: { text: "Orders" } },
            noData: { text: "No chart data is available." },
            series: [
                {
                    id: "orders",
                    type: "area",
                    name: "Orders",
                    data: [],
                },
            ],
        },
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
