import {
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    createMockWorkspaceConfig,
    workspaceCompactBarOpenDrawer,
} from "../../../../../../storybook";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { WorkspaceCompactBar } from "./workspace-compact-bar";

interface CompactBarStoryArgs {
    workspace: WorkspaceConfig;
}

const meta: Meta<CompactBarStoryArgs> = {
    title: "Showcase/Workbench/Workspace Compact Bar",
    component: WorkspaceCompactBar,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-compact-bar\` shows the active workspace label and an open-navigation control on compact mobile layouts.

### When to use

- Use above the compact workspace feed below the \`lg\` breakpoint.

### When not to use

- Use \`app-workspace-sidebar\` on wider layouts.

### How to use

- Set required \`workspace\`; listen to \`openDrawer\`.

### Related

- apps/showcase/docs/workspace-compact-mobile.md
- apps/showcase/src/app/features/workbench/components/workspace-compact-bar/workspace-compact-bar.ts`,
            },
        },
    },
    args: { workspace: createMockWorkspaceConfig() },
    render: (args) => ({
        props: {
            ...args,
            onOpenDrawer: workspaceCompactBarOpenDrawer,
        },
        template: `
            <app-workspace-compact-bar
                [workspace]="workspace"
                (openDrawer)="onOpenDrawer()"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<CompactBarStoryArgs>;

export const Default: Story = {};

export const Badge: Story = {
    args: {
        workspace: createMockWorkspaceConfig({
            badge: "Beta",
            badgeVariant: "warning",
        }),
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
