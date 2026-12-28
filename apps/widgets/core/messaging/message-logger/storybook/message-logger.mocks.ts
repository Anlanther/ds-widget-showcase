import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import MESSAGE_LOGGER_WIDGET_METADATA from "../src/app/constants/message-logger.metadata";

export const MESSAGE_LOGGER_STORY_PRESETS = {
    desktop: { frameWidth: 520, frameHeight: 480 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const messageLoggerHostAction = fn().mockName(
    "message-logger.host.onAction",
);

export function createMessageLoggerStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        MESSAGE_LOGGER_WIDGET_METADATA,
        overrides,
    );
}
