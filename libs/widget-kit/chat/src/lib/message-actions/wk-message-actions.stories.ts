import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkMessageActions } from "./wk-message-actions";

const meta: Meta<WkMessageActions> = {
    title: "Widget Kit/Chat/Message Actions",
    component: WkMessageActions,
    args: {
        messageId: "msg-1",
        content: "Copy this message.",
        feedback: undefined,
        showCopy: true,
        showFeedback: true,
        showRegenerate: true,
    },
};

export default meta;
type Story = StoryObj<WkMessageActions>;

export const Default: Story = {};

export const Liked: Story = {
    args: { feedback: "up" },
};

export const CopyOnly: Story = {
    args: { showFeedback: false, showRegenerate: false },
};
