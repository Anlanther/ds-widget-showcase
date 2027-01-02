import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkDateDivider } from "./wk-date-divider";

const meta: Meta<WkDateDivider> = {
    title: "Widget Kit/Chat/Date Divider",
    component: WkDateDivider,
    parameters: {
        docs: {
            description: {
                component: `\`wk-date-divider\` from \`@widget-kit/chat\` renders a labeled divider for a message timestamp formatted through \`dsDate\` and \`DateService\`.

### When to use

- Use between message groups to mark a calendar day in a chat log.
- Use \`format\` when the surrounding chat layout needs a shorter or longer date label.

### When not to use

- Do not use for standalone section dividers; use \`ds-divider\` directly.
- Do not use for time-only separators inside a single day.

### How to use

- Pass an ISO \`timestamp\` and an optional Luxon \`format\`; omit \`timestamp\` when no divider label should appear.
- The component renders through \`ds-divider\` and \`dsDate\`.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/design-system/layout/docs/design-system-components-layout.md`,
            },
        },
    },
    args: {
        timestamp: "2026-12-22T10:15:00.000Z",
        format: "DDD",
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [WkDateDivider] },
        template: `
            <div style="padding: var(--ds-card-padding);">
                <wk-date-divider [timestamp]="timestamp" [format]="format" />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkDateDivider>;

export const Default: Story = {};

export const CustomFormat: Story = {
    args: {
        format: "yyyy LLL dd",
    },
};

export const WithoutTimestamp: Story = {
    args: {
        timestamp: undefined,
    },
};
