import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "@design-system/ui";
import { DsHoverCard } from "./hover-card";

const meta: Meta = {
    title: "Overlays/Hover Card",
    argTypes: {
        showDelay: { control: "number" },
        hideDelay: { control: "number" },
        linger: { control: "boolean" },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsHoverCard, DsButton] },
        template: `
            <div style="display: flex; gap: var(--ds-space-5); padding: var(--ds-space-8);">
                <button
                    type="button"
                    class="story-button"
                    [dsHoverCard]="preview"
                    dsHoverCardPlacement="bottom-start"
                    dsHoverCardLabel="Release details"
                    [dsHoverCardShowDelay]="showDelay ?? 200"
                    [dsHoverCardHideDelay]="hideDelay ?? 120"
                    [dsHoverCardLinger]="linger ?? false"
                >
                    Hover for a rich preview
                </button>
                <ng-template #preview>
                    <h2 style="margin: 0 0 var(--ds-space-2); font-size: var(--ds-font-size-lg);">
                        Release details
                    </h2>
                    <p style="margin: 0; color: var(--ds-color-text-muted);">
                        This panel stays interactive while the pointer is inside
                        it, can contain long content, and scrolls inside the
                        viewport.
                    </p>
                </ng-template>
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<{ showDelay?: number; hideDelay?: number; linger?: boolean }>;

export const Default: Story = {};

export const Lingering: Story = {
    args: { linger: true },
};

export const LongContent: Story = {
    render: () => ({
        props: {},
        moduleMetadata: { imports: [DsHoverCard, DsButton] },
        template: `
            <div style="padding: var(--ds-space-8);">
                <button
                    type="button"
                    [dsHoverCard]="preview"
                    dsHoverCardPlacement="bottom"
                    dsHoverCardLabel="Long preview"
                    [dsHoverCardLinger]="true"
                >
                    Hover for long content
                </button>
                <ng-template #preview>
                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-3);">
                        <h2 style="margin: 0; font-size: var(--ds-font-size-lg);">
                            Long preview content
                        </h2>
                        @for (item of [1, 2, 3, 4, 5, 6, 7, 8]; track item) {
                        <p style="margin: 0; color: var(--ds-color-text-muted);">
                            Paragraph {{ item }} of a preview that is tall enough
                            to scroll inside the viewport-capped panel.
                        </p>
                        }
                    </div>
                </ng-template>
            </div>
        `,
    }),
};
