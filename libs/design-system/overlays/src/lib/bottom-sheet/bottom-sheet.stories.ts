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
