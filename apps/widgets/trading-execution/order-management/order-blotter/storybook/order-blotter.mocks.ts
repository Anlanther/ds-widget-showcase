import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import ORDER_BLOTTER_WIDGET_METADATA from "../src/app/constants/order-blotter.metadata";

export const ORDER_BLOTTER_STORY_PRESETS = {
    desktop: { frameWidth: 900, frameHeight: 520 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const orderBlotterHostAction = fn().mockName(
    "order-blotter.host.onAction",
);

export function createOrderBlotterStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(ORDER_BLOTTER_WIDGET_METADATA, overrides);
}
