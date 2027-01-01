import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import SEND_MESSAGE_WIDGET_METADATA from "../../src/app/constants/send-message.metadata";

export const SEND_MESSAGE_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 440 },
    mockData: { frameWidth: 560, frameHeight: 520 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export function createSendMessageStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(SEND_MESSAGE_WIDGET_METADATA, overrides);
}
