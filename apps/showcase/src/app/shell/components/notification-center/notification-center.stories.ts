import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    createMockNotifications,
    notificationCenterStoryProviders,
    type NotificationCenterStubOptions,
} from "../../../../../storybook";
import { NotificationCenter } from "./notification-center";

function notificationProviders(
    options: NotificationCenterStubOptions = {},
): Provider[] {
    return notificationCenterStoryProviders(options);
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Shell/Notification Center",
    component: NotificationCenter,
    parameters: {
        docs: {
            description: {
                component: `\`app-notification-center\` renders the notification bell popover with an unread badge and the notification history panel.

### When to use

- Use in the shell top bar for host-wide widget and workspace notifications.

### When not to use

- Use \`app-notification-panel\` when embedding only the notification history without the bell trigger.

### How to use

- It takes no inputs and reads notifications from \`NotificationCenterService\`.

### Related

- apps/showcase/docs/top-bar-controls.md
- apps/showcase/src/app/shell/components/notification-center/notification-center.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: notificationProviders() }),
    ],
};

export const NoNotifications: Story = {
    decorators: [
        applicationConfig({
            providers: notificationProviders({ notifications: [] }),
        }),
    ],
};

export const ManyNotifications: Story = {
    decorators: [
        applicationConfig({
            providers: notificationProviders({
                notifications: [
                    ...createMockNotifications(),
                    ...createMockNotifications(),
                ],
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: notificationProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
