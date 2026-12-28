import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import CORE_FILTER_METADATA from "../src/app/constants/core-filter.metadata";

export const CORE_FILTER_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 520 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const coreFilterHostAction = fn().mockName(
    "core-filter.host.onAction",
);

export function createCoreFilterStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CORE_FILTER_METADATA, overrides);
}
