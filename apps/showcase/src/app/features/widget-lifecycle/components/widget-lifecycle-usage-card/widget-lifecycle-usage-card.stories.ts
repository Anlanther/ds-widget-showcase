import type { Meta, StoryObj } from "@storybook/angular-vite";
import { createMockUsageSummary } from "../../../../../../storybook";
import type { WidgetUsageSummary } from "../../models/widget-lifecycle.model";
import { WidgetLifecycleUsageCard } from "./widget-lifecycle-usage-card";

interface UsageCardStoryArgs {
    usage: WidgetUsageSummary;
    environment: string;
}

const meta: Meta<UsageCardStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Usage Card",
    component: WidgetLifecycleUsageCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-usage-card\` shows recorded renders, active users, load failures, and the last used timestamp for a widget.

### When to use

- Use inside the widget lifecycle detail view to show recorded usage for the selected environment.

### When not to use

- Use \`app-widget-lifecycle-adoption-card\` for saved placements and release availability.

### How to use

- Set required \`usage\` and \`environment\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-usage-card/widget-lifecycle-usage-card.ts`,
            },
        },
    },
    args: {
        usage: createMockUsageSummary(),
        environment: "development",
    },
};

export default meta;
type Story = StoryObj<UsageCardStoryArgs>;

export const Default: Story = {};

export const NoUsage: Story = {
    args: {
        usage: createMockUsageSummary({
            renders: 0,
            activeUsers: 0,
            lastUsedAt: null,
        }),
    },
};

export const LoadFailures: Story = {
    args: {
        usage: createMockUsageSummary({ loadFailures: 3 }),
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
