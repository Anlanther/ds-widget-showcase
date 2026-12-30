import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkMessageList } from "./wk-message-list";

const meta: Meta<WkMessageList> = {
    title: "Widget Kit/Chat/Message List",
    component: WkMessageList,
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
        props: args,
        moduleMetadata: { imports: [WkMessageList] },
        template: `
            <div style="height: 420px; border: 1px solid var(--ds-color-border);">
                <wk-message-list
                    [messages]="messages"
                    [assistantName]="assistantName"
                    [userName]="userName"
                    [logLabel]="logLabel"
                    [showActions]="showActions"
                    [showDateDividers]="showDateDividers"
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
