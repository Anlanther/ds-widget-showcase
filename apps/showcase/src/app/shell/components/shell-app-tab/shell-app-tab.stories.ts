import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    accessPolicyStoryProviders,
    accessStoryProviders,
    appCatalogStoryProviders,
    createMockShellTab,
    workspacePageStoryProviders,
} from "../../../../../storybook";
import type { ShellTab } from "../../models/shell-tab.model";
import { ShellAppTab } from "./shell-app-tab";

interface ShellAppTabStoryArgs {
    tab: ShellTab;
    active: boolean;
}

function shellAppTabProviders(): Provider[] {
    return [
        ...accessStoryProviders(),
        ...appCatalogStoryProviders(),
        ...accessPolicyStoryProviders(),
        ...workspacePageStoryProviders(),
    ];
}

const meta: Meta<ShellAppTabStoryArgs> = {
    title: "Showcase/Shell/Shell App Tab",
    component: ShellAppTab,
    parameters: {
        docs: {
            description: {
                component: `\`app-shell-app-tab\` renders the workspace page for one open app tab and hides it with the \`hidden\` and \`inert\` attributes when inactive.

### When to use

- Use in the shell to host each open app tab's workspace page.

### When not to use

- Use \`app-workspace-page\` directly when rendering a single workspace page without tab state.

### How to use

- Set required \`tab\` and optional \`active\`.

### Related

- apps/showcase/docs/navigation-and-tabs.md
- apps/showcase/src/app/shell/components/shell-app-tab/shell-app-tab.ts`,
            },
        },
    },
    args: {
        tab: createMockShellTab(),
        active: true,
    },
};

export default meta;
type Story = StoryObj<ShellAppTabStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: shellAppTabProviders() })],
};

export const Inactive: Story = {
    args: { active: false },
    decorators: [applicationConfig({ providers: shellAppTabProviders() })],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: shellAppTabProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
