import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsMessageBubble } from "./message-bubble";

const meta: Meta<DsMessageBubble> = {
    title: "Components/Message Bubble",
    parameters: {
        docs: {
            description: {
                component: `\`ds-message-bubble\` from \`@design-system/ui\` is a chat message surface with role-based tone and alignment, streaming and error states, and avatar and action slots.

### When to use

- Use to render individual user, assistant, system, or tool messages in chat, comments, and thread views.

### When not to use

- Use \`ds-banner\` for page-level notices and \`ds-snackbar\` for transient notifications.
- Use \`@widget-kit/chat\` for full conversation lists, source lists, and message actions composition.

### How to use

- Set \`role\`, \`alignment\`, \`status\`, \`label\`, and \`meta\`; project message content by default, \`[dsMessageBubbleAvatar]\` for the avatar slot, and \`[dsMessageBubbleActions]\` for the action row.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-chat.md`,
            },
        },
    },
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
