import type {
    CustomComponentDoc,
    DesignSystemComponentDoc,
} from "@workspace/storybook";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    {
        packageName: "@design-system/forms",
        className: "DsComposer",
        selector: "ds-composer",
    },
    {
        packageName: "@design-system/forms",
        className: "DsChip",
        selector: "ds-chip",
    },
    {
        packageName: "@design-system/overlays",
        className: "DsDialog",
        selector: "ds-dialog",
    },
    {
        packageName: "@design-system/ui",
        className: "DsEmptyState",
        selector: "ds-empty-state",
    },
];

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "AiChatDemo",
        path: "apps/widgets/core/collaboration/ai-chat-demo/src/app/ai-chat-demo.ts",
        purpose:
            "Widget shell with conversation layout, composer, attachment handling, preview dialog, and host command adaptation.",
    },
    {
        name: "AiChatDemoStore",
        path: "apps/widgets/core/collaboration/ai-chat-demo/src/app/state/ai-chat-demo.store.ts",
        purpose:
            "Component-provided ChatTransport store owning conversations, streaming subscription, rerun, and feedback.",
    },
    {
        name: "applyChatStreamEvent and message helpers",
        path: "apps/widgets/core/collaboration/ai-chat-demo/src/app/utils/ai-chat-demo-message.utils.ts",
        purpose:
            "Pure helpers creating messages and reducing stream events into assistant messages.",
    },
    {
        name: "conversationTitleFromPrompt and summarizeConversation",
        path: "apps/widgets/core/collaboration/ai-chat-demo/src/app/utils/ai-chat-demo-conversation.utils.ts",
        purpose:
            "Pure helpers trimming conversation titles and building sidebar summaries.",
    },
    {
        name: "WkConversationList",
        path: "libs/widget-kit/chat/src/lib/conversation-list/wk-conversation-list.ts",
        purpose:
            "Shared conversation sidebar with selection and new chat actions.",
    },
    {
        name: "WkMessageList",
        path: "libs/widget-kit/chat/src/lib/message-list/wk-message-list.ts",
        purpose:
            "Shared thread list composing message bubbles, actions, markdown, sources, and scroll controls.",
    },
    {
        name: "WkMessageThinking",
        path: "libs/widget-kit/chat/src/lib/message-thinking/wk-message-thinking.ts",
        purpose:
            "Shared collapsible assistant thinking disclosure with auto-expand and auto-collapse behavior.",
    },
    {
        name: "WkMessageActions, WkSourceList, WkMarkdown, WkDateDivider, WkScrollToBottom",
        path: "libs/widget-kit/chat/src/lib",
        purpose:
            "Internal chat components rendered inside WkMessageList for feedback, citations, markdown, date dividers, and scrolling.",
    },
    {
        name: "WkAttachmentList",
        path: "libs/widget-kit/chat/src/lib/attachment-list/wk-attachment-list.ts",
        purpose:
            "Shared attachment list for draft and message attachments with removal and preview events.",
    },
];
