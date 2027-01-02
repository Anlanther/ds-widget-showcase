import type { Meta, StoryObj } from "@storybook/angular-vite";
import {
    createMockReleaseSummary,
    createMockSavedUsage,
} from "../../../../../../storybook";
import type { WidgetReleaseSummary, WidgetSavedUsage } from "../../models/widget-lifecycle.model";
import { WidgetLifecycleAdoptionCard } from "./widget-lifecycle-adoption-card";

interface AdoptionCardStoryArgs {
    saved: WidgetSavedUsage;
    release: WidgetReleaseSummary | null;
    environment: string;
}

const meta: Meta<AdoptionCardStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Adoption Card",
    component: WidgetLifecycleAdoptionCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-adoption-card\` summarises saved placement usage and release availability for a widget.

### When to use

- Use inside the widget lifecycle detail view to show adoption and release state for one widget.

### When not to use

- Use \`app-widget-lifecycle-usage-card\` for recorded render metrics and \`app-widget-lifecycle-retirement-card\` for retirement blockers.

### How to use

- Set required \`saved\`, \`release\`, and \`environment\` inputs.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-adoption-card/widget-lifecycle-adoption-card.ts`,
            },
        },
    },
    args: {
        saved: createMockSavedUsage(),
        release: createMockReleaseSummary(),
        environment: "development",
    },
};

export default meta;
type Story = StoryObj<AdoptionCardStoryArgs>;

export const Default: Story = {};

export const Unreleased: Story = {
    args: { release: null },
};

export const DisabledRelease: Story = {
    args: {
        release: createMockReleaseSummary({
            available: false,
            disabled: true,
            disabledReason: "Disabled in the active release catalogue.",
        }),
    },
};

export const NoSavedPlacements: Story = {
    args: { saved: createMockSavedUsage({ placements: 0, users: 0 }) },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
