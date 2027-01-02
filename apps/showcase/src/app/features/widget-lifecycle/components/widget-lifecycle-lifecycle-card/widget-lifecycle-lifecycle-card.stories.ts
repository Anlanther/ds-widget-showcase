import type { Meta, StoryObj } from "@storybook/angular-vite";
import { createMockLifecycleState } from "../../../../../../storybook";
import type { WidgetLifecycleState } from "../../models/widget-lifecycle.model";
import { WidgetLifecycleLifecycleCard } from "./widget-lifecycle-lifecycle-card";

interface LifecycleCardStoryArgs {
    lifecycle: WidgetLifecycleState;
}

const meta: Meta<LifecycleCardStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Lifecycle Card",
    component: WidgetLifecycleLifecycleCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-lifecycle-card\` shows a widget's lifecycle status, review date, disposition, and notes.

### When to use

- Use inside the widget lifecycle detail view to show the lifecycle record.

### When not to use

- Use \`app-widget-lifecycle-ownership-card\` for maintainers and support environments.

### How to use

- Set required \`lifecycle\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-lifecycle-card/widget-lifecycle-lifecycle-card.ts`,
            },
        },
    },
    args: {
        lifecycle: createMockLifecycleState(),
    },
};

export default meta;
type Story = StoryObj<LifecycleCardStoryArgs>;

export const Default: Story = {};

export const Deprecated: Story = {
    args: {
        lifecycle: createMockLifecycleState({
            status: "deprecated",
            disposition: {
                kind: "replace",
                targetWidgetType: "core-grid",
                targetDate: "2027-06-30",
            },
            notes: "Replace with the consolidated grid widget.",
        }),
    },
};

export const Retired: Story = {
    args: {
        lifecycle: createMockLifecycleState({
            status: "retired",
            reviewBy: null,
            disposition: { kind: "remove" },
        }),
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
