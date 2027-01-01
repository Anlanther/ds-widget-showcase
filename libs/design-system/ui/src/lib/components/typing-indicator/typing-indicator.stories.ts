import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTypingIndicator } from "./typing-indicator";

const meta: Meta<DsTypingIndicator> = {
    title: "Components/Typing Indicator",
    parameters: {
        docs: {
            description: {
                component: `\`ds-typing-indicator\` from \`@design-system/ui\` renders an accessible inline typing or streaming status indicator in dots or caret variants.

### When to use

- Use in chat and assistant surfaces while a response is being generated or streamed.

### When not to use

- Use \`ds-spinner\` or \`ds-progress\` for general loading, and \`ds-message-bubble\` with \`status="streaming"\` for the message surface itself.
- Use \`@widget-kit/chat\` for full conversation composition.

### How to use

- Set \`variant\` (\`dots\` or \`caret\`) and \`label\` (exposed as \`aria-label\`); it has no projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-chat.md`,
            },
        },
    },
    component: DsTypingIndicator,
    args: {
        variant: "dots",
        label: "Assistant is typing",
    },
    argTypes: {
        variant: { control: "inline-radio", options: ["dots", "caret"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
};

export default meta;
type Story = StoryObj<DsTypingIndicator>;

export const Dots: Story = {};

export const Caret: Story = {
    args: { variant: "caret", label: "Assistant is responding" },
};
