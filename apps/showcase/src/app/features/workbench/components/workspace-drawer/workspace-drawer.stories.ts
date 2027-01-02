import {
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { AccessDecision } from "../../../../core/state/access.model";
import type { AppChannelSelection } from "@interop/interop";
import {
    createMockPrivateChannel,
    createMockWorkspaceConfig,
    workspaceDrawerAddWorkspace,
    workspaceDrawerChannelSelect,
    workspaceDrawerDeleteWorkspace,
    workspaceDrawerEditWorkspace,
    workspaceDrawerWidgetMenuToggle,
    workspaceDrawerWorkspaceAccessRequested,
    workspaceDrawerWorkspaceSelect,
} from "../../../../../../storybook";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { WorkspaceDrawer } from "./workspace-drawer";

interface WorkspaceDrawerStoryArgs {
    open: boolean;
    workspaces: readonly WorkspaceConfig[];
    activeWorkspace: WorkspaceConfig;
    canManageWidgets: boolean;
    canManageWorkspaces: boolean;
    canManageAccess: boolean;
    canSwitchAppChannel: boolean;
    channel: AppChannelSelection;
    widgetMenuOpen: boolean;
    workspaceAccess: Readonly<Record<string, AccessDecision>>;
}

const workspaces: readonly WorkspaceConfig[] = [
    createMockWorkspaceConfig(),
    createMockWorkspaceConfig({
        id: "workspace-ai-demo",
        key: "ai-demo",
        label: "AI Demo",
        icon: "sparkles",
        description:
            "Stream an assistant conversation beside a document viewer.",
    }),
];

const meta: Meta<WorkspaceDrawerStoryArgs> = {
    title: "Showcase/Workbench/Workspace Drawer",
    component: WorkspaceDrawer,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-drawer\` hosts the workspace sidebar inside an overlay side navigation drawer for compact layouts.

### When to use

- Use on compact layouts below \`lg\` when the workspace navigation opens from the compact bar.

### When not to use

- Use \`app-workspace-sidebar\` directly on wide layouts.

### How to use

- Bind \`open\` two-way, set required \`workspaces\`, \`activeWorkspace\`, and \`channel\`, plus capabilities and access inputs; listen to the sidebar outputs.

### Related

- apps/showcase/docs/workspace-compact-mobile.md
- apps/showcase/src/app/features/workbench/components/workspace-drawer/workspace-drawer.ts`,
            },
        },
    },
    args: {
        open: true,
        workspaces,
        activeWorkspace: workspaces[0],
        canManageWidgets: true,
        canManageWorkspaces: true,
        canManageAccess: true,
        canSwitchAppChannel: true,
        channel: createMockPrivateChannel(),
        widgetMenuOpen: false,
        workspaceAccess: {},
    },
    render: (args) => ({
        props: {
            ...args,
            onWorkspaceSelect: workspaceDrawerWorkspaceSelect,
            onWidgetMenuToggle: workspaceDrawerWidgetMenuToggle,
            onAddWorkspace: workspaceDrawerAddWorkspace,
            onEditWorkspace: workspaceDrawerEditWorkspace,
            onDeleteWorkspace: workspaceDrawerDeleteWorkspace,
            onWorkspaceAccessRequested: workspaceDrawerWorkspaceAccessRequested,
            onChannelSelect: workspaceDrawerChannelSelect,
        },
        template: `
            <div style="height: 640px; display: flex;">
                <app-workspace-drawer
                    [open]="open"
                    [workspaces]="workspaces"
                    [activeWorkspace]="activeWorkspace"
                    [canManageWidgets]="canManageWidgets"
                    [canManageWorkspaces]="canManageWorkspaces"
                    [canManageAccess]="canManageAccess"
                    [canSwitchAppChannel]="canSwitchAppChannel"
                    [channel]="channel"
                    [widgetMenuOpen]="widgetMenuOpen"
                    [workspaceAccess]="workspaceAccess"
                    (workspaceSelect)="onWorkspaceSelect($event)"
                    (widgetMenuToggle)="onWidgetMenuToggle()"
                    (addWorkspace)="onAddWorkspace()"
                    (editWorkspace)="onEditWorkspace()"
                    (deleteWorkspace)="onDeleteWorkspace()"
                    (workspaceAccessRequested)="onWorkspaceAccessRequested()"
                    (channelSelect)="onChannelSelect($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WorkspaceDrawerStoryArgs>;

export const Default: Story = {};

export const Closed: Story = {
    args: { open: false },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
