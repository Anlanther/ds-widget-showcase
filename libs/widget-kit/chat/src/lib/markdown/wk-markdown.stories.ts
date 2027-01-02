import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkMarkdown } from "./wk-markdown";

const meta: Meta<WkMarkdown> = {
    title: "Widget Kit/Chat/Markdown",
    component: WkMarkdown,
    parameters: {
        docs: {
            description: {
                component: `\`wk-markdown\` from \`@widget-kit/chat\` renders sanitized markdown with copyable code blocks and lazy syntax highlighting.

### When to use

- Use for assistant and user message content that may contain markdown, lists, tables, links, and code blocks.
- Use during streaming with \`streaming\` enabled so unclosed code fences still render cleanly.

### When not to use

- Do not use for arbitrary trusted HTML; markdown is sanitized before rendering.
- Do not use for short plain labels; use regular text or a design-system text primitive.

### How to use

- Pass \`content\` and set \`streaming\` while tokens are still arriving.
- Code blocks gain copy controls and language labels automatically.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/widget-kit/chat/docs/index.md`,
            },
        },
    },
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
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [WkMarkdown] },
        template: `
            <div style="padding: var(--ds-card-padding); max-width: 720px;">
                <wk-markdown [content]="content" [streaming]="streaming" />
            </div>
        `,
    }),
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

export const Streaming: Story = {
    args: {
        streaming: true,
        content:
            "Streaming a partial reply with **bold** text and a list:\n\n- One\n- Two",
    },
};

export const LongContent: Story = {
    args: {
        content: Array.from(
            { length: 8 },
            (_, index) =>
                `## Section ${index + 1}\n\nParagraph ${index + 1} with a [reference](https://example.com/section-${index + 1}) and inline code \`value-${index + 1}\`.`,
        ).join("\n\n"),
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
