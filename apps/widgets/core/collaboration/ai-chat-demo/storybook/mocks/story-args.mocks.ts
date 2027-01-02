import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import AI_CHAT_DEMO_WIDGET_METADATA from "../../src/app/constants/ai-chat-demo.metadata";

export const AI_CHAT_DEMO_STORY_PRESETS = {
    desktop: { frameWidth: 760, frameHeight: 640 },
    mockData: { frameWidth: 920, frameHeight: 680 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 560 },
} as const;

export function createAiChatDemoStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(AI_CHAT_DEMO_WIDGET_METADATA, overrides);
}
