import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    accessStoryProviders,
    workbenchStoryProviders,
    workspaceGridEditWidget,
    workspaceGridRemoveWidget,
    workspaceGridWidgetAction,
    type AccessServiceStubOptions,
    type WorkbenchStoreStubOptions,
} from "../../../../../../storybook";
import type { WorkspaceLayoutMode } from "../../../apps/models/catalog-app.model";
import { WorkspaceGrid } from "./workspace-grid";

interface WorkspaceGridStoryArgs {
    appId: string;
    workspaceId: string;
    active: boolean;
    loading: boolean;
    compact: boolean;
    layoutMode: WorkspaceLayoutMode;
    canManageWidgets: boolean;
}

function gridProviders(options: {
    readonly access?: AccessServiceStubOptions;
    readonly workbench?: WorkbenchStoreStubOptions;
} = {}): Provider[] {
    return [
        ...accessStoryProviders(options.access ?? {}),
        ...workbenchStoryProviders({
            workbench: options.workbench ?? {},
        }),
    ];
}

const meta: Meta<WorkspaceGridStoryArgs> = {
    title: "Showcase/Workbench/Workspace Grid",
    component: WorkspaceGrid,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-grid\` renders a workspace's placed widgets on the grid canvas or the compact stacked feed, with loading, empty, access, and layout editing states.

### When to use

- Use in the workspace page for each accessible workspace.

### When not to use

- Use \`app-workspace-grid-canvas\` or \`app-workspace-grid-stack\` directly only when composing a custom wrapper.

### How to use

- Set required \`appId\` and \`workspaceId\`, plus \`active\`, \`loading\`, \`compact\`, \`layoutMode\`, and \`canManageWidgets\`; listen to \`editWidget\`, \`removeWidget\`, and \`widgetAction\`.
- Widget placements come from \`WorkbenchStore\` and access through \`AccessService\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`,
            },
        },
    },
    args: {
        appId: "tab-core-dashboard",
        workspaceId: "workspace-typical-dashboard",
        active: true,
        loading: false,
        compact: false,
        layoutMode: "fit",
        canManageWidgets: true,
    },
    render: (args) => ({
        props: {
            ...args,
            onEditWidget: workspaceGridEditWidget,
            onRemoveWidget: workspaceGridRemoveWidget,
            onWidgetAction: workspaceGridWidgetAction,
        },
        template: `
            <div style="height: 560px; width: 100%; padding: var(--ds-space-4); box-sizing: border-box;">
                <app-workspace-grid
                    [appId]="appId"
                    [workspaceId]="workspaceId"
                    [active]="active"
                    [loading]="loading"
                    [compact]="compact"
                    [layoutMode]="layoutMode"
                    [canManageWidgets]="canManageWidgets"
                    (editWidget)="onEditWidget($event)"
                    (removeWidget)="onRemoveWidget($event)"
                    (widgetAction)="onWidgetAction($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WorkspaceGridStoryArgs>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: gridProviders() }),
    ],
};

export const Loading: Story = {
    args: { loading: true },
    decorators: [
        applicationConfig({ providers: gridProviders() }),
    ],
};

export const Compact: Story = {
    args: { compact: true, active: true },
    decorators: [
        applicationConfig({ providers: gridProviders() }),
    ],
};

export const Empty: Story = {
    decorators: [
        applicationConfig({
            providers: gridProviders({
                workbench: { widgetsByWorkspace: {} },
            }),
        }),
    ],
};

export const ReadOnly: Story = {
    args: { canManageWidgets: false },
    decorators: [
        applicationConfig({ providers: gridProviders() }),
    ],
};

export const MobileViewport: Story = {
    args: { compact: true },
    decorators: [
        applicationConfig({ providers: gridProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
