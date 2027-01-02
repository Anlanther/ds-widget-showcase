import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WidgetLifecycleRetirementCard } from "./widget-lifecycle-retirement-card";

interface RetirementCardStoryArgs {
    blockers: readonly string[];
    readiness: string;
}

const meta: Meta<RetirementCardStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Retirement Card",
    component: WidgetLifecycleRetirementCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-retirement-card\` shows retirement readiness and the blockers that still prevent retiring a widget.

### When to use

- Use in the lifecycle detail view for deprecated, retired, and readiness review.

### When not to use

- Use \`app-widget-lifecycle-lifecycle-card\` for status and disposition details.

### How to use

- Set required \`blockers\` and \`readiness\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-retirement-card/widget-lifecycle-retirement-card.ts`,
            },
        },
    },
    args: {
        blockers: [],
        readiness: "Ready to retire",
    },
};

export default meta;
type Story = StoryObj<RetirementCardStoryArgs>;

export const Default: Story = {};

export const WithBlockers: Story = {
    args: {
        blockers: ["2 saved placements still reference this widget.", "Active release still serves this widget."],
        readiness: "2 blockers",
    },
};

export const NotInRetirement: Story = {
    args: {
        blockers: [],
        readiness: "Not in retirement",
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
