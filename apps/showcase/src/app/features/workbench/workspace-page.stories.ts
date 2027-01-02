import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import type { AppChannelSelection } from "@interop/interop";
import {
    accessPolicyStoryProviders,
    accessStoryProviders,
    appCatalogStoryProviders,
    createMockTabConfig,
    workspacePageStoryProviders,
    type AccessServiceStubOptions,
    type WidgetCatalogStubOptions,
    type WorkbenchStoreStubOptions,
} from "../../../../storybook";
import type { TabConfig } from "./models/workbench.model";
import { WorkspacePage } from "./workspace-page";

interface WorkspacePageStoryArgs {
    tab: TabConfig;
    visible: boolean;
}

interface WorkspacePageProviderOptions {
    readonly access?: AccessServiceStubOptions;
    readonly catalog?: WidgetCatalogStubOptions;
    readonly workbench?: WorkbenchStoreStubOptions;
    readonly channel?: { readonly selection?: AppChannelSelection };
}

function workspaceProviders(
    options: WorkspacePageProviderOptions = {},
): Provider[] {
    return [
        ...accessStoryProviders(options.access ?? {}),
        ...appCatalogStoryProviders(),
        ...accessPolicyStoryProviders(),
        ...workspacePageStoryProviders({
            catalog: options.catalog ?? {},
            workbench: options.workbench ?? {},
            channel: options.channel ?? {},
        }),
    ];
}

const meta: Meta<WorkspacePageStoryArgs> = {
    title: "Showcase/Workbench/Workspace Page",
    component: WorkspacePage,
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: `\`app-workspace-page\` composes the workspace sidebar or compact bar, widgets grid or stack, widget menu, workspace and widget dialogs, and app channel selection for one app tab.

### When to use

- Use inside \`app-shell-app-tab\` for each open app tab.

### When not to use

- Use \`app-workspace-grid\` or \`app-workspace-sidebar\` directly when composing a smaller layout.

### How to use

- Set required \`tab\` and optional \`visible\`; the page computes the active workspace, access, channel, and layout from host stores.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/workspace-page.ts`,
            },
        },
    },
    args: {
        tab: createMockTabConfig(),
        visible: true,
    },
    render: (args) => ({
        props: { ...args },
        template: `
            <div style="height: 100vh;">
                <app-workspace-page [tab]="tab" [visible]="visible" />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WorkspacePageStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: workspaceProviders() })],
};

export const CatalogLoading: Story = {
    decorators: [
        applicationConfig({
            providers: workspaceProviders({
                catalog: { loading: true },
                workbench: { widgetsByWorkspace: {} },
            }),
        }),
    ],
};

export const NoAccessibleWorkspace: Story = {
    decorators: [
        applicationConfig({
            providers: workspaceProviders({
                access: {
                    effectiveAccess: {
                        workspaces: {
                            "workspace-typical-dashboard": {
                                level: "locked",
                                reason: "Your role cannot open this workspace.",
                            },
                        },
                    },
                },
            }),
        }),
    ],
};

export const ReadOnlySession: Story = {
    decorators: [
        applicationConfig({
            providers: workspaceProviders({
                access: {
                    capabilities: {
                        manageWidgets: false,
                        manageWorkspaces: false,
                        manageAccess: false,
                        switchAppChannel: false,
                    },
                },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: workspaceProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
