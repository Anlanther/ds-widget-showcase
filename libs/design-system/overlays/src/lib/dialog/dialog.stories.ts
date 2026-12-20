import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "@design-system/ui";
import { DsDialog } from "./dialog";

interface DialogStoryArgs {
    open: boolean;
    heading: string;
    description: string;
    size: "sm" | "md" | "lg";
    showClose: boolean;
    closeOnBackdrop: boolean;
    closeOnEscape: boolean;
}

const meta: Meta<DialogStoryArgs> = {
    title: "Overlays/Dialog",
    args: {
        open: true,
        heading: "Delete workspace",
        description: "This action cannot be undone.",
        size: "md",
        showClose: true,
        closeOnBackdrop: true,
        closeOnEscape: true,
    },
    argTypes: {
        size: { control: "select", options: ["sm", "md", "lg"] },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsDialog, DsButton] },
        template: `
            <ds-dialog
                [(open)]="open"
                [heading]="heading"
                [description]="description"
                [size]="size"
                [showClose]="showClose"
                [closeOnBackdrop]="closeOnBackdrop"
                [closeOnEscape]="closeOnEscape"
            >
                <p style="margin: 0;">
                    All data, settings, and member access for this workspace will be permanently removed.
                </p>
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Cancel</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Delete workspace</ds-button>
                </div>
            </ds-dialog>
        `,
    }),
};

export default meta;
type Story = StoryObj<DialogStoryArgs>;

export const Default: Story = {};

export const AlertDialog: Story = {
    args: {
        heading: "Discard changes?",
        description: "Unsaved edits will be lost.",
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsDialog, DsButton] },
        template: `
            <ds-dialog
                [(open)]="open"
                role="alertdialog"
                [heading]="heading"
                [description]="description"
                [size]="size"
            >
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Keep editing</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Discard</ds-button>
                </div>
            </ds-dialog>
        `,
    }),
};
