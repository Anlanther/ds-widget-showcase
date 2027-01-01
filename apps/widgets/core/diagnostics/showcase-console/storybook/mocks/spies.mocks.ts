import { fn } from "storybook/test";

export const showcaseConsoleHostAction = fn().mockName(
    "showcase-console.host.onAction",
);
export const showcaseConsoleFrameRetryAction = fn().mockName(
    "showcase-console.frame.onRetry",
);
export const showcaseConsoleCommandExecute = fn().mockName(
    "showcase-console.hostCommand.execute",
);
export const showcaseConsoleAccessSavePolicy = fn().mockName(
    "showcase-console.access.savePolicy",
);
export const showcaseConsoleAccessReload = fn().mockName(
    "showcase-console.access.reload",
);
