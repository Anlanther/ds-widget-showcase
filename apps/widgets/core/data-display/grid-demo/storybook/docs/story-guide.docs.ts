import type { StoryGuideEntry } from "@workspace/storybook";

export const STORY_GUIDE: readonly StoryGuideEntry[] = [
    {
        name: "ResizableWidgetFrame",
        description: "Metadata defaults with pixel frame sizing, drag resize, and frame chrome controls.",
    },
    {
        name: "WindowFrame",
        description: "Host-owned dialog window chrome with move, maximize, and close controls.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description: "Compact toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description: "Frame loading state in the workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description: "Deferred CoreDemoService keeps the widget orders resource pending so the ds-empty-state loading copy shows.",
    },
    {
        name: "LoadingAction",
        description: "Deferred saveOrders keeps the Send action in flight after a bulk edit.",
    },
    {
        name: "MockData",
        description: "Fixture orders and Actions spies for host intents and content interactions.",
    },
    {
        name: "FinanceExample, HrExample, InventoryExample, PerformanceExample",
        description: "Mock-data examples for each AG Grid Enterprise and Community feature mode.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description: "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description: "Failing CoreDemoService shows the orders error ds-empty-state with a working Retry action.",
    },
    {
        name: "ActionError",
        description: "Failing saveOrders shows the save error banner and emits the failure notification.",
    },
];
