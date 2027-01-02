import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    accessStoryProviders,
    workbenchStoryProviders,
    widgetMenuClose,
    widgetMenuNotice,
    type AccessServiceStubOptions,
    type WidgetCatalogStubOptions,
} from "../../../../../../storybook";
import { WidgetMenu } from "./widget-menu";

interface WidgetMenuStoryArgs {
    appId: string;
    workspaceId: string;
    workspaceLabel: string;
    docked: boolean;
}

function widgetMenuProviders(options: {
    readonly access?: AccessServiceStubOptions;
    readonly catalog?: WidgetCatalogStubOptions;
} = {}): Provider[] {
    return [
        ...accessStoryProviders(options.access ?? {}),
        ...workbenchStoryProviders({ catalog: options.catalog ?? {} }),
    ];
}

const meta: Meta<WidgetMenuStoryArgs> = {
    title: "Showcase/Workbench/Widget Menu",
    component: WidgetMenu,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-menu\` lists catalog widgets filtered by query, category, and tags, shows placement counts and access state, and starts drag or adds widgets to the active workspace.

### When to use

- Use when a workspace admin opens the widget menu to add widgets to a workspace.

### When not to use

- Use \`app-workspace-sidebar\` for workspace navigation and actions.

### How to use

- Set required \`appId\`, \`workspaceId\`, and \`workspaceLabel\`, plus optional \`docked\`; listen to \`close\` and \`notice\`.
- Widget entries and access come from \`WidgetCatalog\` and \`AccessService\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts`,
            },
        },
    },
    args: {
        appId: "tab-core-dashboard",
        workspaceId: "workspace-typical-dashboard",
        workspaceLabel: "Typical Dashboard",
        docked: false,
    },
    render: (args) => ({
        props: {
            ...args,
            onClose: widgetMenuClose,
            onNotice: widgetMenuNotice,
        },
        template: `
            <app-widget-menu
                [appId]="appId"
                [workspaceId]="workspaceId"
                [workspaceLabel]="workspaceLabel"
                [docked]="docked"
                (close)="onClose()"
                (notice)="onNotice($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<WidgetMenuStoryArgs>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: widgetMenuProviders() }),
    ],
};

export const Docked: Story = {
    args: { docked: true },
    decorators: [
        applicationConfig({ providers: widgetMenuProviders() }),
    ],
};

export const CatalogError: Story = {
    decorators: [
        applicationConfig({
            providers: widgetMenuProviders({
                catalog: {
                    error: new Error(
                        "The widget catalogue could not be loaded.",
                    ),
                },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: widgetMenuProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
