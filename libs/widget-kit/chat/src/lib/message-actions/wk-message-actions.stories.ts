import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkMessageActions } from "./wk-message-actions";

const feedbackSelected = fn().mockName("wk-message-actions.feedbackSelected");
const regenerateRequested = fn().mockName(
    "wk-message-actions.regenerateRequested",
);
const messageCopied = fn().mockName("wk-message-actions.copied");

const meta: Meta<WkMessageActions> = {
    title: "Widget Kit/Chat/Message Actions",
    component: WkMessageActions,
    parameters: {
        docs: {
            description: {
                component: `\`wk-message-actions\` from \`@widget-kit/chat\` renders copy, feedback, and regenerate controls for an assistant message.

### When to use

- Use beside assistant messages when users can copy content, rate a response, or request a regenerate.
- Use when actions must stay visible and touch-sized instead of appearing on hover.

### When not to use

- Do not use for user messages or streaming messages that are still receiving tokens.
- Use \`ds-button\` groups for generic page actions.

### How to use

- Pass required \`messageId\` and \`content\`, optionally set \`feedback\`, \`showCopy\`, \`showFeedback\`, \`showRegenerate\`, labels, and \`testId\`.
- Listen to \`feedbackSelected\`, \`regenerateRequested\`, and \`copied\`.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/design-system/ui/docs/design-system-components-ui.md`,
            },
        },
    },
    args: {
        messageId: "msg-1",
        content: "Copy this message.",
        feedback: undefined,
        copyLabel: "Copy message",
        copiedLabel: "Copied",
        thumbsUpLabel: "Good response",
        thumbsDownLabel: "Bad response",
        regenerateLabel: "Regenerate response",
        showCopy: true,
        showFeedback: true,
        showRegenerate: true,
    },
    render: (args) => ({
        props: {
            ...args,
            onFeedbackSelected: feedbackSelected,
            onRegenerateRequested: regenerateRequested,
            onCopied: messageCopied,
        },
        moduleMetadata: { imports: [WkMessageActions] },
        template: `
            <div style="padding: var(--ds-card-padding);">
                <wk-message-actions
                    [messageId]="messageId"
                    [content]="content"
                    [feedback]="feedback"
                    [copyLabel]="copyLabel"
                    [copiedLabel]="copiedLabel"
                    [thumbsUpLabel]="thumbsUpLabel"
                    [thumbsDownLabel]="thumbsDownLabel"
                    [regenerateLabel]="regenerateLabel"
                    [showCopy]="showCopy"
                    [showFeedback]="showFeedback"
                    [showRegenerate]="showRegenerate"
                    (feedbackSelected)="onFeedbackSelected($event)"
                    (regenerateRequested)="onRegenerateRequested()"
                    (copied)="onCopied()"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkMessageActions>;

export const Default: Story = {};

export const Liked: Story = {
    args: { feedback: "up" },
};

export const Disliked: Story = {
    args: { feedback: "down" },
};

export const CopyOnly: Story = {
    args: { showFeedback: false, showRegenerate: false },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
