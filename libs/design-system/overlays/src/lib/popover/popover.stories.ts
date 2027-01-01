import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge, DsButton } from "@design-system/ui";
import {
    DsPopover,
    DsPopoverHeaderMeta,
    type DsPopoverPlacement,
} from "./popover";

interface PopoverStoryArgs {
    open: boolean;
    triggerIcon: string;
    triggerLabel: string;
    triggerBadge: string | number | undefined;
    heading: string;
    ariaLabel: string;
    placement: DsPopoverPlacement;
    size: "sm" | "md" | "lg";
    showClose: boolean;
    closeLabel: string;
    closeOnEscape: boolean;
}

const meta: Meta<PopoverStoryArgs> = {
    title: "Overlays/Popover",
    parameters: {
        docs: {
            description: {
                component: `\`ds-popover\` from \`@design-system/overlays\` renders an icon-button trigger and a non-modal anchored dialog panel with optional heading, header metadata slot, close action, and scrollable body.

### When to use

- Use for contextual, click-triggered content such as details, small forms, or supplementary actions anchored to a trigger.

### When not to use

- Use \`ds-menu\` for command menus, \`[dsTooltip]\` for short text hints, and \`[dsHoverCard]\` for hover-triggered previews.
- Use \`ds-dialog\` for blocking tasks.

### How to use

- Set two-way \`open\`, trigger inputs, \`heading\`, \`ariaLabel\`, \`placement\`, \`showClose\`, \`closeLabel\`, \`closeSize\`, \`closeOnEscape\`, \`width\`, and \`maxHeight\`; project body content by default and header metadata with \`[dsPopoverHeaderMeta]\`.
- Listen to \`opened\` and \`closed\`, or call \`close(reason)\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/overlays/docs/design-system-components-overlays-menu-popover.md`,
            },
        },
    },
    args: {
        open: false,
        triggerIcon: "info",
        triggerLabel: "Open release details",
        triggerBadge: undefined,
        heading: "Popover",
        ariaLabel: "Popover",
        placement: "bottom-end",
        showClose: true,
        closeLabel: "Close popover",
        closeOnEscape: true,
    },
    argTypes: {
        placement: {
            control: "select",
            options: [
                "top-start",
                "top",
                "top-end",
                "left-start",
                "left",
                "left-end",
                "right-start",
                "right",
                "right-end",
                "bottom-start",
                "bottom",
                "bottom-end",
            ],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        showClose: { control: "boolean" },
        closeOnEscape: { control: "boolean" },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: {
            imports: [DsPopover, DsPopoverHeaderMeta, DsBadge, DsButton],
        },
        template: `
            <ds-popover
                [(open)]="open"
                [triggerIcon]="triggerIcon"
                [triggerLabel]="triggerLabel"
                [triggerBadge]="triggerBadge"
                [heading]="heading"
                [ariaLabel]="ariaLabel"
                [placement]="placement"
                [size]="size"
                [showClose]="showClose"
                [closeLabel]="closeLabel"
                [closeOnEscape]="closeOnEscape"
            >
                <ds-badge dsPopoverHeaderMeta size="sm" variant="outline">
                    Local
                </ds-badge>
                <p style="margin: 0;">
                    Popover content can include text, actions, and rich
                    interactive content.
                </p>
                <div
                    style="display: flex; justify-content: flex-end; gap: var(--ds-space-2);"
                >
                    <ds-button
                        variant="secondary"
                        size="sm"
                        (clicked)="open = false"
                    >
                        Cancel
                    </ds-button>
                    <ds-button size="sm" (clicked)="open = false">
                        Apply
                    </ds-button>
                </div>
            </ds-popover>
        `,
    }),
};

export default meta;
type Story = StoryObj<PopoverStoryArgs>;

export const Default: Story = {};

export const Open: Story = {
    args: { open: true },
};

export const LargeDensity: Story = {
    args: { open: true, size: "lg" },
};
