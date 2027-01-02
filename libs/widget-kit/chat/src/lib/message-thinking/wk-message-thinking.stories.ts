import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkMessageThinking } from "./wk-message-thinking";

const expandedChange = fn().mockName("wk-message-thinking.expandedChange");

const meta: Meta<WkMessageThinking> = {
    title: "Widget Kit/Chat/Message Thinking",
    component: WkMessageThinking,
    parameters: {
        docs: {
            description: {
                component: `\`wk-message-thinking\` from \`@widget-kit/chat\` renders an assistant message's thinking as a collapsible disclosure built on \`ds-expansion-panel\` and \`wk-markdown\`.

### When to use

- Use inside an assistant message when reasoning or thought text should be available separately from the final reply.
- Use when thinking arrives while a reply streams and should collapse once the reply completes.

### When not to use

- Do not use for tool call details or citations; use \`ds-expansion-panel\` directly or \`wk-source-list\`.
- Do not render when there is no thinking text.

### How to use

- Pass required \`thinking\`, set \`streaming\` while the message is still streaming, and optionally set \`label\` and \`testId\`.
- Bind \`expanded\` two-way to observe or control expansion. The panel starts expanded while streaming and auto-collapses when streaming completes.
- Render through \`wk-message-list\` for the standard message integration.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/widget-kit/chat/docs/index.md
- libs/design-system/disclosure/docs/design-system-components-disclosure.md`,
            },
        },
    },
    args: {
        thinking:
            "Checking the workspace records before summarizing the active widgets.",
        streaming: false,
        label: "Thinking",
    },
    render: (args) => ({
        props: {
            ...args,
            onExpandedChange: expandedChange,
        },
        moduleMetadata: { imports: [WkMessageThinking] },
        template: `
            <div style="padding: var(--ds-space-3);">
                <wk-message-thinking
                    [thinking]="thinking"
                    [streaming]="streaming"
                    [label]="label"
                    [expanded]="expanded"
                    (expandedChange)="onExpandedChange($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkMessageThinking>;

export const Default: Story = {};

export const Streaming: Story = {
    args: {
        streaming: true,
        thinking:
            "Checking the workspace records before summarizing. One lookup is still in progress.",
    },
};

export const Expanded: Story = {
    args: {
        expanded: true,
    },
};

export const LongContent: Story = {
    args: {
        expanded: true,
        thinking: `Reviewing the request in three steps:

1. Confirm the active workspace widgets.
2. Compare the lookup results with the saved notes.
3. Summarize the findings for the user.

\`\`\`ts
const ready = records.length === 3;
\`\`\``,
    },
};

export const MobileViewport: Story = {
    args: {
        expanded: true,
        thinking:
            "Reviewing the request on a narrow viewport before summarizing the result.",
    },
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
