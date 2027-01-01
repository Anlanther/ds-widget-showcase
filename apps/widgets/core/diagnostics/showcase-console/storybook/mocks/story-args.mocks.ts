import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import SHOWCASE_CONSOLE_WIDGET_METADATA from "../../src/app/constants/showcase-console.metadata";

export const SHOWCASE_CONSOLE_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 620 },
    mockData: { frameWidth: 560, frameHeight: 760 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 620 },
} as const;

export function createShowcaseConsoleStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        SHOWCASE_CONSOLE_WIDGET_METADATA,
        overrides,
    );
}
