import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkMessageList } from "./wk-message-list";

const feedbackSelected = fn().mockName("wk-message-list.feedbackSelected");
const regenerateRequested = fn().mockName(
    "wk-message-list.regenerateRequested",
);
const retryRequested = fn().mockName("wk-message-list.retryRequested");
const attachmentPreviewed = fn().mockName(
    "wk-message-list.attachmentPreviewed",
);
const sourceActivated = fn().mockName("wk-message-list.sourceActivated");

const meta: Meta<WkMessageList> = {
    title: "Widget Kit/Chat/Message List",
    component: WkMessageList,
    parameters: {
        docs: {
            description: {
                component: `\`wk-message-list\` from \`@widget-kit/chat\` renders the scrollable chat log with date dividers, message bubbles, thinking and tool disclosures, attachments, sources, actions, and status states.

### When to use

- Use as the main conversation log in a chat widget.
- Use when messages can stream, fail, contain citations or attachments, or need scroll-to-latest handling.

### When not to use

- Do not build a second message renderer around this component; use \`wk-markdown\` and \`wk-message-actions\` only when composing a different layout.
- Use \`ds-message-bubble\` directly for a single static message outside a conversation log.

### How to use

- Pass \`messages\` and listen to \`feedbackSelected\`, \`regenerateRequested\`, \`retryRequested\`, \`attachmentPreviewed\`, and \`sourceActivated\`.
- Set labels such as \`assistantName\`, \`userName\`, \`logLabel\`, \`typingLabel\`, \`thinkingLabel\`, \`retryLabel\`, \`openSourceLabel\`, and \`emptyLabel\` as needed.
- Give the host a constrained height so internal scrolling and the scroll-to-latest control behave as expected.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/widget-kit/chat/docs/index.md`,
            },
        },
    },
    args: {
        assistantName: "Assistant",
        userName: "You",
        logLabel: "Conversation",
        showActions: true,
        showDateDividers: true,
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Can you summarize the workspace?",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
            },
            {
                id: "msg-2",
                role: "assistant",
                content:
                    "Here is a **mock summary** with a code block:\n\n```ts\nconst ready = true;\n```",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "complete",
                reasoning: "Checking the workspace records before summarizing.",
                sources: [
                    {
                        id: "source-1",
                        title: "Workspace notes",
                        url: "https://example.com/workspace-notes",
                        kind: "web",
                        snippet:
                            "Workspace notes excerpt for the citation preview.",
                        section: "Overview",
                    },
                ],
            },
        ],
    },
    render: (args) => ({
        props: {
            ...args,
            onFeedbackSelected: feedbackSelected,
            onRegenerateRequested: regenerateRequested,
            onRetryRequested: retryRequested,
            onAttachmentPreviewed: attachmentPreviewed,
            onSourceActivated: sourceActivated,
        },
        moduleMetadata: { imports: [WkMessageList] },
        template: `
            <div style="height: 420px; max-width: 100%; border: 1px solid var(--ds-color-border);">
                <wk-message-list
                    [messages]="messages"
                    [assistantName]="assistantName"
                    [userName]="userName"
                    [logLabel]="logLabel"
                    [showActions]="showActions"
                    [showDateDividers]="showDateDividers"
                    (feedbackSelected)="onFeedbackSelected($event)"
                    (regenerateRequested)="onRegenerateRequested($event)"
                    (retryRequested)="onRetryRequested($event)"
                    (attachmentPreviewed)="onAttachmentPreviewed($event)"
                    (sourceActivated)="onSourceActivated($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkMessageList>;

export const Default: Story = {};

export const Streaming: Story = {
    args: {
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Stream a reply.",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
            },
            {
                id: "msg-2",
                role: "assistant",
                content: "Streaming a partial reply",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "streaming",
            },
        ],
    },
};

export const ErrorState: Story = {
    args: {
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Trigger an error.",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
            },
            {
                id: "msg-2",
                role: "assistant",
                content: "I started working on a reply",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "error",
                error: "The mock assistant stream failed.",
            },
        ],
    },
};

export const Empty: Story = {
    args: {
        messages: [],
    },
};

export const Interrupted: Story = {
    args: {
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Summarize the workspace.",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
            },
            {
                id: "msg-2",
                role: "assistant",
                content: "The summary stopped before all sections were read.",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "interrupted",
            },
        ],
    },
};

export const ReasoningAndToolCalls: Story = {
    args: {
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Look up the latest orders.",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
            },
            {
                id: "msg-2",
                role: "assistant",
                content: "Three matching records were found.",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "complete",
                reasoning:
                    "Checking the order lookup fixture before answering.",
                toolCalls: [
                    {
                        id: "tool-1",
                        name: "lookup_orders",
                        status: "complete",
                        result: "Three matching records.",
                    },
                ],
            },
        ],
    },
};

export const StreamingThinking: Story = {
    args: {
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Look up the latest orders.",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
            },
            {
                id: "msg-2",
                role: "assistant",
                content: "",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "streaming",
                reasoning:
                    "Checking the workspace records before summarizing the active widgets.",
            },
        ],
    },
};

export const Attachments: Story = {
    args: {
        messages: [
            {
                id: "msg-1",
                role: "user",
                content: "Review the attached report.",
                createdAt: "2026-12-22T10:15:00.000Z",
                status: "complete",
                attachments: [
                    { id: "att-1", name: "report.pdf", size: 184320 },
                    { id: "att-2", name: "diagram.png", size: 5242880 },
                ],
            },
            {
                id: "msg-2",
                role: "assistant",
                content: "The report contains two summary sections.",
                createdAt: "2026-12-22T10:15:02.000Z",
                status: "complete",
            },
        ],
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
