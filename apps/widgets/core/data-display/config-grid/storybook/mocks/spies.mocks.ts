import { fn } from "storybook/test";

export const configGridHostAction = fn().mockName("config-grid.host.onAction");
export const configGridConfigRequest = fn().mockName(
    "config-grid.config.getGridConfig",
);
