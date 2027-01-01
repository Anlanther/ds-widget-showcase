import { fn } from "storybook/test";

export const messageLoggerHostAction = fn().mockName(
    "message-logger.host.onAction",
);
export const messageLoggerFrameRetryAction = fn().mockName(
    "message-logger.frame.onRetry",
);
export const messageLoggerInteropSubscribe = fn().mockName(
    "message-logger.interop.subscribe",
);
export const messageLoggerInteropPublish = fn().mockName(
    "message-logger.interop.publish",
);
