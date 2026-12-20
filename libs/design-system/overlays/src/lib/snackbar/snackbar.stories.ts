import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsSnackbar } from "./snackbar";

interface SnackbarStoryArgs {
    open: boolean;
    message: string;
    actionLabel: string;
    variant: "neutral" | "success" | "warning" | "danger" | "info";
    position:
        | "top-start"
        | "top-center"
        | "top-end"
        | "bottom-start"
        | "bottom-center"
        | "bottom-end";
    duration: number;
    dismissible: boolean;
}

const meta: Meta<SnackbarStoryArgs> = {
    title: "Overlays/Snackbar",
    args: {
        open: true,
        message: "Workspace settings saved.",
        actionLabel: "Undo",
        variant: "neutral",
        position: "bottom-center",
        duration: 0,
        dismissible: true,
    },
    argTypes: {
        variant: {
            control: "select",
            options: ["neutral", "success", "warning", "danger", "info"],
        },
        position: {
            control: "select",
            options: [
                "top-start",
                "top-center",
                "top-end",
                "bottom-start",
                "bottom-center",
                "bottom-end",
            ],
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsSnackbar] },
        template: `
            <ds-snackbar
                [(open)]="open"
                [message]="message"
                [actionLabel]="actionLabel"
                [variant]="variant"
                [position]="position"
                [duration]="duration"
                [dismissible]="dismissible"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<SnackbarStoryArgs>;

export const Default: Story = {};

export const Success: Story = {
    args: { variant: "success", message: "Changes published successfully." },
};

export const Danger: Story = {
    args: {
        variant: "danger",
        message: "Could not connect to the workspace.",
        actionLabel: "",
    },
};
