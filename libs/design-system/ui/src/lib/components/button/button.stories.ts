import {
    argsToTemplate,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsButton } from "./button";

type ButtonArgs = DsButton & { content: string };

const meta: Meta<ButtonArgs> = {
    title: "Components/Button",
    parameters: {
        docs: {
            description: {
                component: `\`ds-button\` from \`@design-system/ui\` is the standard command button with variants, optional icons, loading and pressed states, and full-width layout.

### When to use

- Use for commands and actions such as Edit, Cancel, Send, Save, or an independent toggle with \`pressed\`.

### When not to use

- Use \`ds-tabs\` for navigable peer content destinations and \`ds-button-toggle-group\` for mutually exclusive local modes.
- Use \`ds-icon-button\` for icon-only actions, and do not use buttons as a segmented navigation control.

### How to use

- Project the button label by default, set \`variant\` and \`type\`, and use \`iconStart\`, \`iconEnd\`, \`disabled\`, \`loading\`, \`fullWidth\`, \`pressed\`, \`ariaLabel\`, and \`loadingLabel\` as needed; \`clicked\` emits for enabled, non-loading clicks.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components.md
- docs/design-system.md`,
            },
        },
    },
    component: DsButton,
    args: {
        content: "Save changes",
        variant: "primary",
        type: "button",
        disabled: false,
        loading: false,
        fullWidth: false,
    },
    argTypes: {
        variant: {
            control: "select",
            options: ["primary", "secondary", "outline", "ghost", "danger"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        type: { control: "select", options: ["button", "submit", "reset"] },
        content: { control: "text" },
        iconStart: { control: "text" },
        iconEnd: { control: "text" },
        pressed: { control: "boolean" },
    },
    render: ({ content, ...args }) => ({
        props: { ...args, content },
        template: `<ds-button ${argsToTemplate(args)}>{{ content }}</ds-button>`,
    }),
};

export default meta;
type Story = StoryObj<ButtonArgs>;

export const Primary: Story = {};

export const Secondary: Story = {
    args: { variant: "secondary", content: "Cancel" },
};

export const Outline: Story = {
    args: { variant: "outline", content: "View details" },
};

export const Ghost: Story = {
    args: { variant: "ghost", content: "Dismiss" },
};

export const Danger: Story = {
    args: { variant: "danger", content: "Delete workspace" },
};

export const WithIcons: Story = {
    args: {
        content: "Download report",
        iconStart: "download",
        iconEnd: "chevron-down",
    },
};

export const Loading: Story = {
    args: { content: "Saving", loading: true },
};

export const Disabled: Story = {
    args: { content: "Unavailable", disabled: true },
};

export const TogglePressed: Story = {
    args: {
        variant: "ghost",
        content: "Scrolling layout",
        iconStart: "arrow-down",
        pressed: true,
    },
};

export const FullWidth: Story = {
    args: { content: "Continue", fullWidth: true },
};
