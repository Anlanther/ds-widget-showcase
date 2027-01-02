import { fn } from "storybook/test";

export const aiChatDemoHostAction = fn().mockName("ai-chat-demo.host.onAction");
export const aiChatDemoFrameRetryAction = fn().mockName(
    "ai-chat-demo.frame.onRetry",
);
export const aiChatDemoStreamRequest = fn().mockName(
    "ai-chat-demo.chat.streamReply",
);
