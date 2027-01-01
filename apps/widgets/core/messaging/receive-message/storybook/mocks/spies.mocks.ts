import { fn } from "storybook/test";

export const receiveMessageHostAction = fn().mockName(
    "receive-message.host.onAction",
);
export const receiveMessageFrameRetryAction = fn().mockName(
    "receive-message.frame.onRetry",
);
export const receiveMessageInteropSubscribe = fn().mockName(
    "receive-message.interop.subscribe",
);
export const receiveMessageInteropPublish = fn().mockName(
    "receive-message.interop.publish",
);
