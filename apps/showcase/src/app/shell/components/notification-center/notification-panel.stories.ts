import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    notificationCenterStoryProviders,
    type NotificationCenterStubOptions,
} from "../../../../../storybook";
import { NotificationPanel } from "./notification-panel";

function notificationPanelProviders(
    options: NotificationCenterStubOptions = {},
): Provider[] {
    return notificationCenterStoryProviders(options);
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Shell/Notification Panel",
    component: NotificationPanel,
    parameters: {
        docs: {
            description: {
                component: `\`app-notification-panel\` lists notification history with read, unread, and variant badges and mark-all-read, clear, mark-read, and remove actions.

### When to use

- Use inside \`app-notification-center\` or another surface that shows notification history.

### When not to use

- Use \`app-notification-center\` when the bell trigger popover is also needed.

### How to use

- It takes no inputs and reads and mutates notifications through \`NotificationCenterService\`.

### Related

- apps/showcase/docs/top-bar-controls.md
- apps/showcase/src/app/shell/components/notification-center/notification-panel.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: notificationPanelProviders() }),
    ],
};

export const Empty: Story = {
    decorators: [
        applicationConfig({
            providers: notificationPanelProviders({ notifications: [] }),
        }),
    ],
};

export const AllRead: Story = {
    decorators: [
        applicationConfig({
            providers: notificationPanelProviders({
                notifications: [
                    {
                        id: "notification-1",
                        title: "Workspace saved",
                        message: "The Typical Dashboard layout was saved.",
                        variant: "success",
                        createdAt: 1767225600000,
                        read: true,
                    },
                ],
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: notificationPanelProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
