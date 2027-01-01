import { fn } from "storybook/test";

export const coreChatHostAction = fn().mockName("core-chat.host.onAction");
export const coreChatFrameRetryAction = fn().mockName(
    "core-chat.frame.onRetry",
);
export const coreChatStreamRequest = fn().mockName(
    "core-chat.chat.streamReply",
);
