import {
    argsToTemplate,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsButton } from "./button";

type ButtonArgs = DsButton & { content: string };

const meta: Meta<ButtonArgs> = {
    title: "Components/Button",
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
