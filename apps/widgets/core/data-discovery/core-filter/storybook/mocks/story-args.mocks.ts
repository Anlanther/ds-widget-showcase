import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import CORE_FILTER_METADATA from "../../src/app/constants/core-filter.metadata";

export const CORE_FILTER_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 520 },
    mockData: { frameWidth: 560, frameHeight: 620 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
    horizontal: { frameWidth: 920, frameHeight: 520 },
    horizontalWide: { frameWidth: 1200, frameHeight: 520 },
    horizontalCompact: { frameWidth: 360, frameHeight: 480 },
} as const;

export function createCoreFilterStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CORE_FILTER_METADATA, overrides);
}
