import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkMarkdown } from "./wk-markdown";

const meta: Meta<WkMarkdown> = {
    title: "Widget Kit/Chat/Markdown",
    component: WkMarkdown,
    args: {
        streaming: false,
        content: `# Heading

A paragraph with **bold**, *italic*, and a [link](https://example.com).

> A blockquote with a list:

- First item
- Second item

\`\`\`ts
export function greet(name: string): string {
    return \`Hello, \${name}\`;
}
\`\`\`
`,
    },
    argTypes: {
        content: { control: "text" },
        streaming: { control: "boolean" },
    },
};

export default meta;
type Story = StoryObj<WkMarkdown>;

export const Default: Story = {};

export const StreamingUnclosedFence: Story = {
    args: {
        streaming: true,
        content: "Streaming a code block:\n\n```ts\nconst answer = 42;",
    },
};
