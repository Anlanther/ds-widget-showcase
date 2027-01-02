import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "@design-system/ui";
import { DsBottomSheet } from "./bottom-sheet";

interface BottomSheetStoryArgs {
    open: boolean;
    heading: string;
    subheading: string;
    size: "sm" | "md" | "lg";
    showHandle: boolean;
    showClose: boolean;
}

const meta: Meta<BottomSheetStoryArgs> = {
    title: "Overlays/Bottom Sheet",
    parameters: {
        docs: {
            story: { inline: false, height: "560px" },
            description: {
                component: `\`ds-bottom-sheet\` from \`@design-system/overlays\` opens a modal bottom sheet through \`DsOverlayService\` with heading, subheading, header actions, footer slot, and dismiss controls.

### When to use

- Use for mobile-friendly modal tasks, filters, or selection panels that should present as a bottom sheet at all viewport sizes.

### When not to use

- Use \`ds-dialog\` for desktop-style modal dialogs that adapt to a sheet on compact layouts.
- Use \`ds-popover\` or \`ds-menu\` for small anchored content and \`ds-snackbar\` for transient notifications.

### How to use

- Set two-way \`open\`, \`heading\`, \`subheading\`, \`showHandle\`, \`showClose\`, \`closeLabel\`, \`closeOnBackdrop\`, \`closeOnEscape\`, \`ariaLabel\`, and \`maxHeight\`; project body content by default, header actions with \`[dsBottomSheetHeaderAction]\`, and footer with \`[dsBottomSheetFooter]\`.
- Listen to \`closed\` and \`dismissed\`, or call \`close(reason)\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/overlays/docs/design-system-components-overlays-dialogs.md`,
            },
        },
    },
    args: {
        open: true,
        heading: "Share workspace",
        subheading: "Choose how you want to share this workspace.",
        showHandle: true,
        showClose: true,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsBottomSheet, DsButton] },
        template: `
            <ds-bottom-sheet
                [(open)]="open"
                [heading]="heading"
                [subheading]="subheading"
                [size]="size"
                [showHandle]="showHandle"
                [showClose]="showClose"
            >
                <p style="margin: 0;">
                    Send a secure link to invited collaborators or copy the workspace address.
                </p>
                <div dsBottomSheetFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Cancel</ds-button>
                    <ds-button (clicked)="open = false">Share link</ds-button>
                </div>
            </ds-bottom-sheet>
        `,
    }),
};

export default meta;
type Story = StoryObj<BottomSheetStoryArgs>;

export const Default: Story = {};
