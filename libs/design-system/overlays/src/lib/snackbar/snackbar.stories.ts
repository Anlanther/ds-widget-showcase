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
    parameters: {
        docs: {
            description: {
                component: `\`ds-snackbar\` from \`@design-system/overlays\` renders a declarative snackbar notification through \`DsOverlayService\`, while \`DsSnackbarService\` opens snackbars imperatively.

### When to use

- Use for transient feedback after an action, with an optional action such as Undo and optional auto-dismiss.

### When not to use

- Use \`ds-banner\` for persistent inline status or validation, \`ds-dialog\` for blocking confirmations, and \`ds-menu\` for commands.

### How to use

- Set two-way \`open\`, \`message\`, \`actionLabel\`, \`variant\`, \`position\`, \`duration\`, \`dismissible\`, \`closeLabel\`, and \`ariaLive\`; listen to \`action\`, \`dismissed\`, and \`closed\`, or call \`close(reason)\`. For imperative use, inject \`DsSnackbarService\` and call \`show(message, config)\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/overlays/docs/design-system-components-overlays-snackbar.md`,
            },
        },
    },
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
