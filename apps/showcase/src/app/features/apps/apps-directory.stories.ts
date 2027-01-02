import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    accessPolicyStoryProviders,
    accessStoryProviders,
    appsDirectoryOpenApp,
    appsFixtureProviders,
    createMockAccessDecision,
    createMockAccessPolicy,
    createMockCatalogApp,
    type AccessPolicyStoreStubOptions,
    type AccessServiceStubOptions,
    type AppCatalogStoreStubOptions,
    type UserAppsStoreStubOptions,
} from "../../../../storybook";
import { AppsDirectory } from "./apps-directory";

interface AppsDirectoryStoryArgs {
    onOpenApp: ReturnType<typeof appsDirectoryOpenApp>;
}

interface AppsDirectoryProviderOptions {
    readonly access?: AccessServiceStubOptions;
    readonly catalog?: AppCatalogStoreStubOptions;
    readonly userApps?: UserAppsStoreStubOptions;
    readonly policies?: AccessPolicyStoreStubOptions;
}

function appsDirectoryProviders(
    options: AppsDirectoryProviderOptions = {},
): Provider[] {
    return [
        ...accessStoryProviders(options.access ?? {}),
        ...appsFixtureProviders({
            catalog: options.catalog ?? {},
            userApps: options.userApps ?? {
                favouriteAppIds: ["core-dashboard"],
            },
        }),
        ...accessPolicyStoryProviders(options.policies ?? {}),
    ];
}

const meta: Meta<AppsDirectoryStoryArgs> = {
    title: "Showcase/Apps/Apps Directory",
    component: AppsDirectory,
    parameters: {
        docs: {
            description: {
                component: `\`app-apps-directory\` lists the shared app catalog with search, category and tag filters, access decoration, favourites, and admin create, edit, delete, and access actions.

### When to use

- Use on the fixed Apps route to browse every registered app in the showcase.

### When not to use

- Use \`app-my-apps\` for favourites and suggestions, and \`app-app-card\` when rendering a single app tile.

### How to use

- Renders from \`AppCatalogStore\`, \`UserAppsStore\`, \`AppCategoriesStore\`, and \`AccessService\`; listen to \`openApp\`.
- It has no inputs or projection slots.

### Related

- apps/showcase/docs/apps-directory.md
- apps/showcase/src/app/features/apps/apps-directory.ts`,
            },
        },
    },
    args: { onOpenApp: appsDirectoryOpenApp },
    render: (args) => ({
        props: { ...args },
        template: `<app-apps-directory (openApp)="onOpenApp($event)" />`,
    }),
};

export default meta;
type Story = StoryObj<AppsDirectoryStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: appsDirectoryProviders() })],
};

export const Loading: Story = {
    decorators: [
        applicationConfig({
            providers: appsDirectoryProviders({
                catalog: { apps: [], loading: true },
            }),
        }),
    ],
};

export const Empty: Story = {
    decorators: [
        applicationConfig({
            providers: appsDirectoryProviders({ catalog: { apps: [] } }),
        }),
    ],
};

export const LoadError: Story = {
    decorators: [
        applicationConfig({
            providers: appsDirectoryProviders({
                catalog: {
                    apps: [createMockCatalogApp()],
                    loadError: new Error(
                        "The app catalog could not be loaded.",
                    ),
                },
            }),
        }),
    ],
};

export const AdminActions: Story = {
    decorators: [
        applicationConfig({
            providers: appsDirectoryProviders({
                policies: { policies: [createMockAccessPolicy()] },
            }),
        }),
    ],
};

export const LockedApp: Story = {
    decorators: [
        applicationConfig({
            providers: appsDirectoryProviders({
                access: {
                    effectiveAccess: {
                        apps: {
                            "core-dashboard": createMockAccessDecision(
                                "locked",
                                "Your role cannot open this app.",
                            ),
                        },
                    },
                },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: appsDirectoryProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
