import {
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    createMockShellTab,
    shellTabsActiveIdChange,
    shellTabsTabClose,
} from "../../../../../storybook";
import type { ShellTab } from "../../models/shell-tab.model";
import { ShellTabs } from "./shell-tabs";

interface ShellTabsStoryArgs {
    openTabs: readonly ShellTab[];
    activeId: string;
    showAdminTabs: boolean;
}

const meta: Meta<ShellTabsStoryArgs> = {
    title: "Showcase/Shell/Shell Tabs",
    component: ShellTabs,
    parameters: {
        docs: {
            description: {
                component: `\`app-shell-tabs\` renders the primary shell tab bar with fixed Apps and admin-only Lifecycle tabs plus closeable workspace app tabs.

### When to use

- Use in the host shell to switch between fixed pages and open app tabs.

### When not to use

- Use \`ds-tabs\` directly for page-level navigation inside a feature.

### How to use

- Set required \`openTabs\` and \`activeId\`, optional \`showAdminTabs\`; listen to \`activeIdChange\` and \`tabClose\`.

### Related

- apps/showcase/docs/top-bar-controls.md
- apps/showcase/src/app/shell/components/shell-tabs/shell-tabs.ts`,
            },
        },
    },
    args: {
        openTabs: [
            createMockShellTab(),
            createMockShellTab({
                id: "tab-data-studio",
                slug: "data-studio",
                label: "Data Studio",
                icon: "database",
                badge: "New",
                badgeVariant: "info",
            }),
        ],
        activeId: "apps",
        showAdminTabs: true,
    },
    render: (args) => ({
        props: {
            ...args,
            onActiveIdChange: shellTabsActiveIdChange,
            onTabClose: shellTabsTabClose,
        },
        template: `
            <app-shell-tabs
                [openTabs]="openTabs"
                [activeId]="activeId"
                [showAdminTabs]="showAdminTabs"
                (activeIdChange)="onActiveIdChange($event)"
                (tabClose)="onTabClose($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<ShellTabsStoryArgs>;

export const Default: Story = {};

export const ActiveAppTab: Story = {
    args: { activeId: "tab-core-dashboard" },
};

export const NoOpenTabs: Story = {
    args: { openTabs: [] },
};

export const AdminTabsHidden: Story = {
    args: { showAdminTabs: false },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
