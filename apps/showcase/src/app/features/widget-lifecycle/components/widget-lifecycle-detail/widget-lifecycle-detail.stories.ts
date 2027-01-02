import type { Meta, StoryObj } from "@storybook/angular-vite";
import {
    createMockConsolidationCandidate,
    createMockWidgetLifecycleEntry,
    createMockWidgetLifecycleGroup,
    lifecycleDetailWidgetSelected,
} from "../../../../../../storybook";
import type { ConsolidationCandidate } from "../../models/widget-lifecycle-analysis";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
} from "../../models/widget-lifecycle.model";
import { WidgetLifecycleDetail } from "./widget-lifecycle-detail";

interface DetailStoryArgs {
    widget: WidgetLifecycleEntry | undefined;
    groups: Readonly<Record<string, readonly WidgetLifecycleGroup[]>>;
    environment: string;
    candidates: readonly ConsolidationCandidate[];
}

const groups: Readonly<Record<string, readonly WidgetLifecycleGroup[]>> = {
    core: [createMockWidgetLifecycleGroup()],
};

const meta: Meta<DetailStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Detail",
    component: WidgetLifecycleDetail,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-detail\` shows the full lifecycle record for the selected widget through adoption, lifecycle, ownership, retirement, consolidation, and usage cards.

### When to use

- Use as the detail panel beside the lifecycle inventory.

### When not to use

- Use the individual cards directly when composing a custom detail layout.

### How to use

- Set \`widget\`, required \`groups\`, \`environment\`, and \`candidates\`; listen to \`widgetSelected\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-detail/widget-lifecycle-detail.ts`,
            },
        },
    },
    args: {
        widget: createMockWidgetLifecycleEntry(),
        groups,
        environment: "development",
        candidates: [createMockConsolidationCandidate()],
    },
    render: (args) => ({
        props: {
            ...args,
            onWidgetSelected: lifecycleDetailWidgetSelected,
        },
        template: `
            <app-widget-lifecycle-detail
                [widget]="widget"
                [groups]="groups"
                [environment]="environment"
                [candidates]="candidates"
                (widgetSelected)="onWidgetSelected($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<DetailStoryArgs>;

export const Default: Story = {};

export const NoWidget: Story = {
    args: { widget: undefined, candidates: [] },
};

export const DeprecatedWidget: Story = {
    args: {
        widget: createMockWidgetLifecycleEntry({
            lifecycle: {
                status: "deprecated",
                since: "2026-01-01",
                reviewBy: "2027-12-31",
                disposition: { kind: "replace", targetWidgetType: "core-grid" },
                notes: "Replace with the consolidated grid widget.",
            },
            retirementBlockers: ["1 saved placement still references this widget."],
        }),
        candidates: [],
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
