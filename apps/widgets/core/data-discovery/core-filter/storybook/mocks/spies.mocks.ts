import { fn } from "storybook/test";

export const coreFilterHostAction = fn().mockName("core-filter.host.onAction");
export const coreFilterFrameRetryAction = fn().mockName(
    "core-filter.frame.onRetry",
);
export const coreFilterInteropPublish = fn().mockName(
    "core-filter.interop.publish",
);
export const coreFilterCountryOptionsRequest = fn().mockName(
    "core-filter.countries.request",
);
export const coreFilterIndustryOptionsRequest = fn().mockName(
    "core-filter.industries.request",
);
