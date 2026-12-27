import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import RECEIVE_MESSAGE_WIDGET_METADATA from "../src/app/constants/receive-message.metadata";

export const RECEIVE_MESSAGE_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 520 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const receiveMessageHostAction = fn().mockName(
    "receive-message.host.onAction",
);

export function createReceiveMessageStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        RECEIVE_MESSAGE_WIDGET_METADATA,
        overrides,
    );
}
