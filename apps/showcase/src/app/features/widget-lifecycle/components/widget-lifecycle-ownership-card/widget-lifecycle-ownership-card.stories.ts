import type { Meta, StoryObj } from "@storybook/angular-vite";
import { createMockOwnershipSummary } from "../../../../../../storybook";
import type { WidgetOwnershipSummary } from "../../models/widget-lifecycle.model";
import { WidgetLifecycleOwnershipCard } from "./widget-lifecycle-ownership-card";

interface OwnershipCardStoryArgs {
    ownership: WidgetOwnershipSummary;
}

const meta: Meta<OwnershipCardStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Ownership Card",
    component: WidgetLifecycleOwnershipCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-ownership-card\` lists maintainers, reviewers, supported environments, and the support runbook for a widget.

### When to use

- Use inside the widget lifecycle detail view to show ownership and support contacts.

### When not to use

- Use \`app-widget-lifecycle-lifecycle-card\` for lifecycle status and review dates.

### How to use

- Set required \`ownership\`.

### Related

- configuration/docs/domain-ownership.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-ownership-card/widget-lifecycle-ownership-card.ts`,
            },
        },
    },
    args: {
        ownership: createMockOwnershipSummary(),
    },
};

export default meta;
type Story = StoryObj<OwnershipCardStoryArgs>;

export const Default: Story = {};

export const NoRunbook: Story = {
    args: {
        ownership: createMockOwnershipSummary({ supportRunbook: null }),
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
