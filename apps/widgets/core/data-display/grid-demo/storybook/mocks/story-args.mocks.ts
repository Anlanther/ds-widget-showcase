import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import GRID_DEMO_WIDGET_METADATA from "../../src/app/constants/grid-demo.metadata";

export const GRID_DEMO_STORY_PRESETS = {
    desktop: { frameWidth: 720, frameHeight: 520 },
    mockData: { frameWidth: 960, frameHeight: 620 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export function createGridDemoStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(GRID_DEMO_WIDGET_METADATA, overrides);
}
