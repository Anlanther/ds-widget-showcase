import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import CHART_DEMO_WIDGET_METADATA from "../../src/app/constants/chart-demo.metadata";

export const CHART_DEMO_STORY_PRESETS = {
    desktop: { frameWidth: 520, frameHeight: 480 },
    mockData: { frameWidth: 720, frameHeight: 560 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export function createChartDemoStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CHART_DEMO_WIDGET_METADATA, overrides);
}
