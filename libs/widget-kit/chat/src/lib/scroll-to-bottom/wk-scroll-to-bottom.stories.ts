import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkScrollToBottom } from "./wk-scroll-to-bottom";

const meta: Meta<WkScrollToBottom> = {
    title: "Widget Kit/Chat/Scroll To Bottom",
    component: WkScrollToBottom,
    args: {
        label: "Jump to latest",
        unread: 0,
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [WkScrollToBottom] },
        template: `
            <div style="position: relative; height: 120px; border: 1px solid var(--ds-color-border);">
                <wk-scroll-to-bottom [label]="label" [unread]="unread" />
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
