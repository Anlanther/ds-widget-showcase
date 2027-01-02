import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkConversationList } from "./wk-conversation-list";

const conversationSelected = fn().mockName("wk-conversation-list.selected");
const conversationCreated = fn().mockName("wk-conversation-list.created");

const meta: Meta<WkConversationList> = {
    title: "Widget Kit/Chat/Conversation List",
    component: WkConversationList,
    parameters: {
        docs: {
            description: {
                component: `\`wk-conversation-list\` from \`@widget-kit/chat\` renders conversation navigation with a new-chat action and date labels from \`DateService\`.

### When to use

- Use when users need to browse, select, or create conversations in a chat widget.
- Use when the list should show a heading, empty state, and optional create action.

### When not to use

- Use \`ds-nav-list\` directly for generic navigation outside chat.
- Do not use for a single active conversation with no navigation.

### How to use

- Pass \`conversations\`, bind \`activeId\`, and listen to \`selected\` and \`created\`.
- Set \`heading\`, \`ariaLabel\`, \`newLabel\`, \`emptyLabel\`, \`showCreate\`, and \`testId\` as needed.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/design-system/navigation/docs/design-system-components-navigation.md`,
            },
        },
    },
    args: {
        heading: "Conversations",
        ariaLabel: "Conversations",
        newLabel: "New chat",
        emptyLabel: "No conversations yet",
        showCreate: true,
        activeId: "conv-1",
        conversations: [
            {
                id: "conv-1",
                title: "Streaming markdown",
                preview: "The lookup completed...",
                updatedAt: "2026-12-22T10:15:00.000Z",
            },
            {
                id: "conv-2",
                title: "Tool call demo",
                preview: "Three matching records.",
                updatedAt: "2026-12-21T16:40:00.000Z",
            },
        ],
    },
    render: (args) => ({
        props: {
            ...args,
            onSelected: conversationSelected,
            onCreated: conversationCreated,
        },
        moduleMetadata: { imports: [WkConversationList] },
        template: `
            <div style="padding: var(--ds-card-padding);">
                <wk-conversation-list
                    [conversations]="conversations"
                    [activeId]="activeId"
                    [heading]="heading"
                    [ariaLabel]="ariaLabel"
                    [newLabel]="newLabel"
                    [emptyLabel]="emptyLabel"
                    [showCreate]="showCreate"
                    (selected)="onSelected($event)"
                    (created)="onCreated()"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkConversationList>;

export const Default: Story = {};

export const Empty: Story = {
    args: { conversations: [], activeId: null },
};

export const MobileViewport: Story = {
    args: {
        conversations: [
            {
                id: "conv-long",
                title: "A long conversation title that needs to wrap or truncate cleanly",
                preview:
                    "A longer preview that verifies the layout at compact widths.",
                updatedAt: "2026-12-22T10:15:00.000Z",
            },
            {
                id: "conv-2",
                title: "Tool call demo",
                preview: "Three matching records.",
                updatedAt: "2026-12-21T16:40:00.000Z",
            },
        ],
    },
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
