import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import SEND_MESSAGE_WIDGET_METADATA from "../src/app/constants/send-message.metadata";

export const SEND_MESSAGE_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 440 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const sendMessageHostAction = fn().mockName(
    "send-message.host.onAction",
);

export function createSendMessageStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(SEND_MESSAGE_WIDGET_METADATA, overrides);
}
