import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    accessPolicyStoryProviders,
    createMockAccessPolicy,
    type AccessPolicyStoreStubOptions,
} from "../../../../../../storybook";
import { AccessEditorDialog } from "./access-editor-dialog";

interface AccessEditorDialogStoryArgs {
    open: boolean;
    appId: string;
    workspaceKey: string | undefined;
}

function accessEditorProviders(
    options: AccessPolicyStoreStubOptions = {},
): Provider[] {
    return accessPolicyStoryProviders({
        policies: [createMockAccessPolicy()],
        ...options,
    });
}

const meta: Meta<AccessEditorDialogStoryArgs> = {
    title: "Showcase/Access/Access Editor Dialog",
    component: AccessEditorDialog,
    parameters: {
        docs: {
            story: { inline: false, height: "680px" },
            description: {
                component: `\`app-access-editor-dialog\` edits visibility audiences and read-only, locked, or hidden rules for an app or workspace inside a design system dialog.

### When to use

- Use when a workspace admin configures access policy for an app or workspace.

### When not to use

- Use \`app-app-editor-dialog\` for app metadata and \`app-workspace-editor-dialog\` for workspace metadata.

### How to use

- Bind \`open\` two-way, set \`appId\` and optional \`workspaceKey\`, and rely on \`AccessPolicyStore\` for targets, principals, policies, and saves.

### Related

- apps/showcase/docs/access-rules.md
- apps/showcase/src/app/features/access/components/access-editor-dialog/access-editor-dialog.ts`,
            },
        },
    },
    args: {
        open: true,
        appId: "core-dashboard",
        workspaceKey: undefined,
    },
};

export default meta;
type Story = StoryObj<AccessEditorDialogStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: accessEditorProviders() })],
};

export const Open: Story = {
    args: { open: true },
    decorators: [applicationConfig({ providers: accessEditorProviders() })],
};

export const Closed: Story = {
    args: { open: false },
    decorators: [applicationConfig({ providers: accessEditorProviders() })],
};

export const WorkspaceAccess: Story = {
    args: {
        open: true,
        appId: "core-dashboard",
        workspaceKey: "typical-dashboard",
    },
    decorators: [applicationConfig({ providers: accessEditorProviders() })],
};

export const Saving: Story = {
    decorators: [
        applicationConfig({
            providers: accessEditorProviders({ saving: true }),
        }),
    ],
};

export const StoreError: Story = {
    decorators: [
        applicationConfig({
            providers: accessEditorProviders({
                error: "Access policies could not be loaded.",
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: accessEditorProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
