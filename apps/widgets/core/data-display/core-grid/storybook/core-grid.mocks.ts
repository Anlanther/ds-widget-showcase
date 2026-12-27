import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import CORE_GRID_WIDGET_METADATA from "../src/app/constants/core-grid.metadata";

export const CORE_GRID_STORY_PRESETS = {
    desktop: { frameWidth: 720, frameHeight: 520 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const coreGridHostAction = fn().mockName("core-grid.host.onAction");

export function createCoreGridStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CORE_GRID_WIDGET_METADATA, overrides);
}
