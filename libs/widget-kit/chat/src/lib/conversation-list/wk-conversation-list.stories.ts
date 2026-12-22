import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkConversationList } from "./wk-conversation-list";

const meta: Meta<WkConversationList> = {
    title: "Widget Kit/Chat/Conversation List",
    component: WkConversationList,
    args: {
        heading: "Conversations",
        newLabel: "New chat",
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
};

export default meta;
type Story = StoryObj<WkConversationList>;

export const Default: Story = {};

export const Empty: Story = {
    args: { conversations: [], activeId: null },
};
