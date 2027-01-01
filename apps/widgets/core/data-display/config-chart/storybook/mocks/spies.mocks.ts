import { fn } from "storybook/test";

export const configChartHostAction = fn().mockName(
    "config-chart.host.onAction",
);
export const configChartConfigRequest = fn().mockName(
    "config-chart.config.getChartConfig",
);
