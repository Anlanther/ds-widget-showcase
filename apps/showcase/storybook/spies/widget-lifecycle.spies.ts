import { fn } from "storybook/test";

export const lifecycleInventoryWidgetSelected = fn().mockName(
    "widget-lifecycle-inventory.widgetSelected",
);
export const lifecycleDetailWidgetSelected = fn().mockName(
    "widget-lifecycle-detail.widgetSelected",
);
export const lifecycleConsolidationCandidateSelected = fn().mockName(
    "widget-lifecycle-consolidation-card.candidateSelected",
);
export const lifecycleToolbarQueryChange = fn().mockName(
    "widget-lifecycle-toolbar.queryChange",
);
export const lifecycleToolbarDomainChange = fn().mockName(
    "widget-lifecycle-toolbar.domainChange",
);
export const lifecycleToolbarGroupChange = fn().mockName(
    "widget-lifecycle-toolbar.groupChange",
);
export const lifecycleToolbarStatusChange = fn().mockName(
    "widget-lifecycle-toolbar.statusChange",
);
export const lifecycleToolbarAttentionChange = fn().mockName(
    "widget-lifecycle-toolbar.attentionChange",
);
export const lifecycleToolbarClearFilters = fn().mockName(
    "widget-lifecycle-toolbar.clearFilters",
);
