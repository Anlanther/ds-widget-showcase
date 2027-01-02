import type { Meta, StoryObj } from "@storybook/angular-vite";
import { createMockWidgetLifecycleSummary } from "../../../../../../storybook";
import type { WidgetLifecycleSummary } from "../../models/widget-lifecycle.model";
import { WidgetLifecycleMetrics } from "./widget-lifecycle-metrics";

interface MetricsStoryArgs {
    summary: WidgetLifecycleSummary | undefined;
}

const meta: Meta<MetricsStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Metrics",
    component: WidgetLifecycleMetrics,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-metrics\` renders the lifecycle summary metric cards for total, active, experimental, deprecated, retired, available, and usage counts.

### When to use

- Use at the top of the lifecycle page to summarise the report.

### When not to use

- Use \`ds-key-metrics\` directly for unrelated metric summaries.

### How to use

- Set optional \`summary\`; an undefined value renders no metrics.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-metrics/widget-lifecycle-metrics.ts`,
            },
        },
    },
    args: {
        summary: createMockWidgetLifecycleSummary(),
    },
};

export default meta;
type Story = StoryObj<MetricsStoryArgs>;

export const Default: Story = {};

export const UndefinedSummary: Story = {
    args: { summary: undefined },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
