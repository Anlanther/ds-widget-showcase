import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import SHOWCASE_CONSOLE_WIDGET_METADATA from "../src/app/constants/showcase-console.metadata";

export const SHOWCASE_CONSOLE_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 620 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 620 },
} as const;

export const showcaseConsoleHostAction = fn().mockName(
    "showcase-console.host.onAction",
);

export function createShowcaseConsoleStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        SHOWCASE_CONSOLE_WIDGET_METADATA,
        overrides,
    );
}
