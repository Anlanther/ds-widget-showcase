import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsComposer } from "./composer";

const meta: Meta<DsComposer> = {
    title: "Forms/Composer",
    component: DsComposer,
    args: {
        placeholder: "Write a message",
        ariaLabel: "Message",
        streaming: false,
        disabled: false,
        readonly: false,
        showAttach: true,
        clearOnSubmit: true,
        rows: 1,
        size: "md",
        value: "",
    },
    argTypes: {
        size: { control: "select", options: ["sm", "md", "lg"] },
        value: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<DsComposer>;

export const Default: Story = {};

export const WithDraft: Story = {
    args: { value: "Draft a short project update." },
};

export const Streaming: Story = {
    args: { streaming: true },
};

export const Disabled: Story = {
    args: { disabled: true },
};
