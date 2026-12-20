import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "@design-system/ui";
import { DsTooltip } from "./tooltip";

const meta: Meta = {
    title: "Overlays/Tooltip",
    decorators: [
        () => ({
            template: `
                <div style="display: flex; gap: var(--ds-space-5); padding: var(--ds-space-8);">
                    <ds-button [dsTooltip]="'Saves your current changes'" dsTooltipPlacement="top">
                        Save
                    </ds-button>
                    <ds-button variant="secondary" [dsTooltip]="'Copy to clipboard'" dsTooltipPlacement="bottom">
                        Copy
                    </ds-button>
                    <ds-button variant="outline" dsTooltip="Disabled hint" [dsTooltipDisabled]="true">
                        Disabled
                    </ds-button>
                </div>
            `,
            moduleMetadata: { imports: [DsTooltip, DsButton] },
        }),
    ],
};

export default meta;
type Story = StoryObj<Meta>;

export const Default: Story = {};

export const Placements: Story = {
    render: () => ({
        props: {},
        template: `
            <div style="display: flex; gap: var(--ds-space-5); padding: var(--ds-space-8);">
                <ds-button [dsTooltip]="'Top tooltip'" dsTooltipPlacement="top-start">Top</ds-button>
                <ds-button [dsTooltip]="'Bottom tooltip'" dsTooltipPlacement="bottom">Bottom</ds-button>
                <ds-button [dsTooltip]="'Right tooltip'" dsTooltipPlacement="right">Right</ds-button>
                <ds-button [dsTooltip]="'Left tooltip'" dsTooltipPlacement="left">Left</ds-button>
            </div>
        `,
        moduleMetadata: { imports: [DsTooltip, DsButton] },
    }),
};
