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
    resizable: boolean;
    maximizable: boolean;
    maximized: boolean;
    initialWidth: number | undefined;
    initialHeight: number | undefined;
    fill: boolean;
}

const meta: Meta<DialogStoryArgs> = {
    title: "Overlays/Dialog",
    args: {
        open: true,
        heading: "Delete workspace",
        description: "This action cannot be undone.",
        showClose: true,
        closeOnBackdrop: true,
        closeOnEscape: true,
        resizable: false,
        maximizable: false,
        maximized: false,
        initialWidth: undefined,
        initialHeight: undefined,
        fill: false,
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
        moduleMetadata: { imports: [DsDialog, DsButton] },
        template: `
            <ds-dialog
                [(open)]="open"
                [(maximized)]="maximized"
                [heading]="heading"
                [description]="description"
                [size]="size"
                [showClose]="showClose"
                [closeOnBackdrop]="closeOnBackdrop"
                [closeOnEscape]="closeOnEscape"
                [resizable]="resizable"
                [maximizable]="maximizable"
                [initialWidth]="initialWidth"
                [initialHeight]="initialHeight"
                [fill]="fill"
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

export const Resizable: Story = {
    args: {
        heading: "Resizable dialog",
        description: "Resize from the edges, the corner, or the keyboard.",
        resizable: true,
        maximizable: true,
        initialWidth: 760,
        initialHeight: 520,
    },
};

export const Maximized: Story = {
    args: {
        heading: "Maximized dialog",
        description: "Expanded to the safe viewport area.",
        resizable: true,
        maximizable: true,
        maximized: true,
        initialWidth: 760,
        initialHeight: 520,
    },
};

export const FillLayout: Story = {
    args: {
        heading: "Widget dialog",
        description: "The dialog body fills the available height.",
        resizable: true,
        maximizable: true,
        fill: true,
        initialWidth: 760,
        initialHeight: 560,
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsDialog, DsButton] },
        template: `
            <ds-dialog
                [(open)]="open"
                [(maximized)]="maximized"
                [heading]="heading"
                [description]="description"
                [resizable]="resizable"
                [maximizable]="maximizable"
                [fill]="fill"
                [initialWidth]="initialWidth"
                [initialHeight]="initialHeight"
            >
                <div
                    style="
                        display: flex;
                        flex: 1 1 auto;
                        min-height: 0;
                        align-items: stretch;
                        justify-content: stretch;
                        border: 1px solid var(--ds-color-border);
                        border-radius: var(--ds-radius-md);
                        background: var(--ds-color-surface);
                    "
                >
                    <div
                        style="
                            display: flex;
                            flex: 1 1 auto;
                            align-items: center;
                            justify-content: center;
                            padding: var(--ds-card-padding);
                            overflow: auto;
                        "
                    >
                        Embedded widget content fills the dialog body.
                    </div>
                </div>
            </ds-dialog>
        `,
    }),
};
