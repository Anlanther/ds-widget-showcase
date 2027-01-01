import { fn } from "storybook/test";

export const sendMessageHostAction = fn().mockName(
    "send-message.host.onAction",
);
export const sendMessageFrameRetryAction = fn().mockName(
    "send-message.frame.onRetry",
);
export const sendMessageInteropPublish = fn().mockName(
    "send-message.interop.publish",
);
