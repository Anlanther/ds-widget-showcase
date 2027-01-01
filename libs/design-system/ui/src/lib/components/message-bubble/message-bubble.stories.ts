import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsMessageBubble } from "./message-bubble";

const meta: Meta<DsMessageBubble> = {
    title: "Components/Message Bubble",
    component: DsMessageBubble,
    args: {
        role: "assistant",
        alignment: "auto",
        status: "complete",
        label: "Assistant",
        meta: "Just now",
    },
    argTypes: {
        role: {
            control: "select",
            options: ["user", "assistant", "system", "tool"],
        },
        alignment: { control: "inline-radio", options: ["auto", "start", "end"] },
        status: {
            control: "select",
            options: ["complete", "streaming", "interrupted", "error"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsMessageBubble] },
        template: `
            <ds-message-bubble [role]="role" [alignment]="alignment" [status]="status" [label]="label" [meta]="meta" [size]="size">
                A short assistant response with a <a href="#">link</a> and inline <code>code</code>.
            </ds-message-bubble>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsMessageBubble>;

export const Assistant: Story = {};

export const User: Story = {
    args: { role: "user", label: "You", meta: null },
};

export const System: Story = {
    args: { role: "system", label: "System", meta: null },
};

export const Streaming: Story = {
    args: { status: "streaming" },
};

export const Interrupted: Story = {
    args: { status: "interrupted", meta: "Stopped" },
};

export const Error: Story = {
    args: { status: "error", meta: "Failed" },
};
