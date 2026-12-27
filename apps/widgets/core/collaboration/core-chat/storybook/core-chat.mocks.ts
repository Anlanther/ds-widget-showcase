import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import CORE_CHAT_WIDGET_METADATA from "../src/app/constants/core-chat.metadata";

export const CORE_CHAT_STORY_PRESETS = {
    desktop: { frameWidth: 760, frameHeight: 640 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 560 },
} as const;

export const coreChatHostAction = fn().mockName("core-chat.host.onAction");

export function createCoreChatStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CORE_CHAT_WIDGET_METADATA, overrides);
}
