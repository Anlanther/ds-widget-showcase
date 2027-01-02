import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import CONFIG_GRID_WIDGET_METADATA from "../../src/app/constants/config-grid.metadata";

export const CONFIG_GRID_STORY_PRESETS = {
    desktop: { frameWidth: 520, frameHeight: 480 },
    mockData: { frameWidth: 720, frameHeight: 560 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export function createConfigGridStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CONFIG_GRID_WIDGET_METADATA, overrides);
}
