import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkAttachmentList } from "./wk-attachment-list";

const meta: Meta<WkAttachmentList> = {
    title: "Widget Kit/Chat/Attachment List",
    component: WkAttachmentList,
    args: {
        removable: true,
        attachments: [
            { id: "att-1", name: "report.pdf", size: 184320 },
            { id: "att-2", name: "diagram.png", size: 5242880 },
        ],
    },
};

export default meta;
type Story = StoryObj<WkAttachmentList>;

export const Removable: Story = {};

export const ReadOnly: Story = {
    args: { removable: false },
};
