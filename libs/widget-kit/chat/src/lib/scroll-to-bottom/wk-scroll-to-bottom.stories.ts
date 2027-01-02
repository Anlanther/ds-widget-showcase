import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkScrollToBottom } from "./wk-scroll-to-bottom";

const jumpedToLatest = fn().mockName("wk-scroll-to-bottom.jumped");

const meta: Meta<WkScrollToBottom> = {
    title: "Widget Kit/Chat/Scroll To Bottom",
    component: WkScrollToBottom,
    parameters: {
        docs: {
            description: {
                component: `\`wk-scroll-to-bottom\` from \`@widget-kit/chat\` renders a jump-to-latest control with an optional unread count.

### When to use

- Use in a chat log when the user scrolls away from the latest message and needs a quick return action.
- Use with \`unread\` when new messages arrive while the user is reading earlier content.

### When not to use

- Do not use as a general purpose floating action button outside chat.
- Do not show it when the log is already scrolled to the latest message.

### How to use

- Pass \`label\`, \`unread\`, and \`testId\` as needed, and listen to \`jumped\`.
- Place inside a positioned chat container so the control stays anchored near the latest message.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/design-system/ui/docs/design-system-components-ui.md`,
            },
        },
    },
    args: {
        label: "Jump to latest",
        unread: 0,
    },
    render: (args) => ({
        props: {
            ...args,
            onJumped: jumpedToLatest,
        },
        moduleMetadata: { imports: [WkScrollToBottom] },
        template: `
            <div style="position: relative; height: 120px; border: 1px solid var(--ds-color-border);">
                <wk-scroll-to-bottom
                    [label]="label"
                    [unread]="unread"
                    (jumped)="onJumped()"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkScrollToBottom>;

export const Default: Story = {};

export const WithUnread: Story = {
    args: { unread: 2 },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
