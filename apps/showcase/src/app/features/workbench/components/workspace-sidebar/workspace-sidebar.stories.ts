import {
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { AccessDecision } from "../../../../core/state/access.model";
import {
    createMockPrivateChannel,
    createMockWorkspaceConfig,
    workspaceSidebarAddWorkspace,
    workspaceSidebarChannelSelect,
    workspaceSidebarDeleteWorkspace,
    workspaceSidebarEditWorkspace,
    workspaceSidebarScrollLayoutChange,
    workspaceSidebarWidgetMenuToggle,
    workspaceSidebarWorkspaceAccessRequested,
    workspaceSidebarWorkspaceSelect,
} from "../../../../../../storybook";
import type { AppChannelSelection } from "@interop/interop";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { WorkspaceSidebar } from "./workspace-sidebar";

interface WorkspaceSidebarStoryArgs {
    workspaces: readonly WorkspaceConfig[];
    activeWorkspace: WorkspaceConfig;
    collapsed: boolean;
    width: number;
    showCollapse: boolean;
    drawer: boolean;
    canManageWidgets: boolean;
    canManageWorkspaces: boolean;
    canManageAccess: boolean;
    canSwitchAppChannel: boolean;
    channel: AppChannelSelection;
    widgetMenuOpen: boolean;
    scrollLayout: boolean;
    layoutSaving: boolean;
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
        badge: "Beta",
        badgeVariant: "info",
    }),
];

const meta: Meta<WorkspaceSidebarStoryArgs> = {
    title: "Showcase/Workbench/Workspace Sidebar",
    component: WorkspaceSidebar,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-sidebar\` renders workspace navigation, channel selection, workspace actions, and layout controls with collapse and resize support.

### When to use

- Use beside the workspace grid on wide layouts to switch workspaces and manage the workspace.

### When not to use

- Use \`app-workspace-drawer\` for the compact mobile drawer and \`app-workspace-compact-bar\` for the compact top bar.

### How to use

- Set required \`workspaces\`, \`activeWorkspace\`, and \`channel\`, plus capability, collapse, width, drawer, and access inputs; listen to the navigation, action, layout, and channel outputs.

### Related

- apps/showcase/docs/workspace-sidebar.md
- apps/showcase/src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts`,
            },
        },
    },
    args: {
        workspaces,
        activeWorkspace: workspaces[0],
        collapsed: false,
        width: 260,
        showCollapse: true,
        drawer: false,
        canManageWidgets: true,
        canManageWorkspaces: true,
        canManageAccess: true,
        canSwitchAppChannel: true,
        channel: createMockPrivateChannel(),
        widgetMenuOpen: false,
        scrollLayout: false,
        layoutSaving: false,
        workspaceAccess: {},
    },
    render: (args) => ({
        props: {
            ...args,
            onWorkspaceSelect: workspaceSidebarWorkspaceSelect,
            onWidgetMenuToggle: workspaceSidebarWidgetMenuToggle,
            onScrollLayoutChange: workspaceSidebarScrollLayoutChange,
            onAddWorkspace: workspaceSidebarAddWorkspace,
            onEditWorkspace: workspaceSidebarEditWorkspace,
            onWorkspaceAccessRequested:
                workspaceSidebarWorkspaceAccessRequested,
            onDeleteWorkspace: workspaceSidebarDeleteWorkspace,
            onChannelSelect: workspaceSidebarChannelSelect,
        },
        template: `
            <div style="height: 640px; display: flex;">
                <app-workspace-sidebar
                    [workspaces]="workspaces"
                    [activeWorkspace]="activeWorkspace"
                    [collapsed]="collapsed"
                    [width]="width"
                    [showCollapse]="showCollapse"
                    [drawer]="drawer"
                    [canManageWidgets]="canManageWidgets"
                    [canManageWorkspaces]="canManageWorkspaces"
                    [canManageAccess]="canManageAccess"
                    [canSwitchAppChannel]="canSwitchAppChannel"
                    [channel]="channel"
                    [widgetMenuOpen]="widgetMenuOpen"
                    [scrollLayout]="scrollLayout"
                    [layoutSaving]="layoutSaving"
                    [workspaceAccess]="workspaceAccess"
                    (workspaceSelect)="onWorkspaceSelect($event)"
                    (widgetMenuToggle)="onWidgetMenuToggle()"
                    (scrollLayoutChange)="onScrollLayoutChange($event)"
                    (addWorkspace)="onAddWorkspace()"
                    (editWorkspace)="onEditWorkspace()"
                    (workspaceAccessRequested)="onWorkspaceAccessRequested()"
                    (deleteWorkspace)="onDeleteWorkspace()"
                    (channelSelect)="onChannelSelect($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WorkspaceSidebarStoryArgs>;

export const Default: Story = {};

export const Collapsed: Story = {
    args: { collapsed: true },
};

export const ReadOnlyCapabilities: Story = {
    args: {
        canManageWidgets: false,
        canManageWorkspaces: false,
        canManageAccess: false,
        canSwitchAppChannel: false,
    },
};

export const Drawer: Story = {
    args: { drawer: true, showCollapse: false },
};

export const ScrollLayout: Story = {
    args: { scrollLayout: true },
};

export const LockedWorkspace: Story = {
    args: {
        workspaceAccess: {
            "workspace-ai-demo": {
                level: "locked",
                reason: "Your role cannot open this workspace.",
            },
        },
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
