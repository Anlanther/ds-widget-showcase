import { fn } from "storybook/test";

export const coreDocViewerHostAction = fn().mockName(
    "core-doc-viewer.host.onAction",
);
export const coreDocViewerFrameRetryAction = fn().mockName(
    "core-doc-viewer.frame.onRetry",
);
