import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import CORE_CHART_WIDGET_METADATA from "../../src/app/constants/core-chart.metadata";

export const CORE_CHART_STORY_PRESETS = {
    desktop: { frameWidth: 520, frameHeight: 480 },
    mockData: { frameWidth: 720, frameHeight: 560 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export function createCoreChartStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CORE_CHART_WIDGET_METADATA, overrides);
}
