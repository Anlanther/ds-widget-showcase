import type { Meta, StoryObj } from "@storybook/angular-vite";
import {
    createMockConsolidationCandidate,
    lifecycleConsolidationCandidateSelected,
} from "../../../../../../storybook";
import type { ConsolidationCandidate } from "../../models/widget-lifecycle-analysis";
import { WidgetLifecycleConsolidationCard } from "./widget-lifecycle-consolidation-card";

interface ConsolidationCardStoryArgs {
    candidates: readonly ConsolidationCandidate[];
}

const meta: Meta<ConsolidationCardStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Consolidation Card",
    component: WidgetLifecycleConsolidationCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-consolidation-card\` lists widgets that could be consolidated with the selected widget based on group, category, tags, and message channels.

### When to use

- Use in the lifecycle detail view when a widget has consolidation candidates.

### When not to use

- Use \`app-widget-lifecycle-inventory\` for the full widget list.

### How to use

- Set required \`candidates\`; listen to \`candidateSelected\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/models/widget-lifecycle-analysis.ts`,
            },
        },
    },
    args: {
        candidates: [
            createMockConsolidationCandidate(),
            createMockConsolidationCandidate({
                score: 2,
                reasons: ["1 shared tag"],
            }),
        ],
    },
    render: (args) => ({
        props: {
            ...args,
            onCandidateSelected: lifecycleConsolidationCandidateSelected,
        },
        template: `
            <app-widget-lifecycle-consolidation-card
                [candidates]="candidates"
                (candidateSelected)="onCandidateSelected($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<ConsolidationCardStoryArgs>;

export const Default: Story = {};

export const NoCandidates: Story = {
    args: { candidates: [] },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
