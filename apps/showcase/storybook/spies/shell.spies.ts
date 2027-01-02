import { fn } from "storybook/test";

export const shellTabsActiveIdChange = fn().mockName(
    "shell-tabs.activeIdChange",
);
export const shellTabsTabClose = fn().mockName("shell-tabs.tabClose");
export const shellUserMenuThemeChange = fn().mockName(
    "shell-user-menu.theme",
);
export const shellUserMenuDensityChange = fn().mockName(
    "shell-user-menu.density",
);
export const shellUserMenuColorSchemeChange = fn().mockName(
    "shell-user-menu.colorScheme",
);
