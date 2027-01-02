import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    accessStoryProviders,
    appsFixtureProviders,
    createMockCatalogApp,
    myAppsOpenApp,
    myAppsOpenDirectory,
    type AccessServiceStubOptions,
    type AppCatalogStoreStubOptions,
    type UserAppsStoreStubOptions,
} from "../../../../storybook";
import { MyApps } from "./my-apps";

interface MyAppsStoryArgs {
    onOpenApp: ReturnType<typeof myAppsOpenApp>;
    onOpenDirectory: ReturnType<typeof myAppsOpenDirectory>;
}

interface MyAppsProviderOptions {
    readonly access?: AccessServiceStubOptions;
    readonly catalog?: AppCatalogStoreStubOptions;
    readonly userApps?: UserAppsStoreStubOptions;
}

function myAppsProviders(options: MyAppsProviderOptions = {}): Provider[] {
    return [
        ...accessStoryProviders(options.access ?? {}),
        ...appsFixtureProviders({
            catalog: options.catalog ?? {},
            userApps: options.userApps ?? {
                favouriteAppIds: ["core-dashboard"],
            },
        }),
    ];
}

const meta: Meta<MyAppsStoryArgs> = {
    title: "Showcase/Apps/My Apps",
    component: MyApps,
    parameters: {
        docs: {
            description: {
                component: `\`app-my-apps\` shows favourite apps and interest-based suggestions derived from the shared catalog.

### When to use

- Use on the My apps view to surface favourites and suggestions.

### When not to use

- Use \`app-apps-directory\` for searching the full catalog, and \`app-app-card\` for a single app tile.

### How to use

- Renders from \`AppCatalogStore\`, \`UserAppsStore\`, \`AppCategoriesStore\`, and \`AccessService\`; listen to \`openApp\` and \`openDirectory\`.
- It has no inputs or projection slots.

### Related

- apps/showcase/docs/my-apps.md
- apps/showcase/src/app/features/apps/my-apps.ts`,
            },
        },
    },
    args: {
        onOpenApp: myAppsOpenApp,
        onOpenDirectory: myAppsOpenDirectory,
    },
    render: (args) => ({
        props: { ...args },
        template: `
            <app-my-apps
                (openApp)="onOpenApp($event)"
                (openDirectory)="onOpenDirectory()"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<MyAppsStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: myAppsProviders() })],
};

export const EmptyFavourites: Story = {
    decorators: [
        applicationConfig({
            providers: myAppsProviders({
                userApps: { favouriteAppIds: [] },
            }),
        }),
    ],
};

export const NoCatalogApps: Story = {
    decorators: [
        applicationConfig({
            providers: myAppsProviders({
                catalog: { apps: [] },
                userApps: { favouriteAppIds: [] },
            }),
        }),
    ],
};

export const MultipleApps: Story = {
    decorators: [
        applicationConfig({
            providers: myAppsProviders({
                catalog: {
                    apps: [
                        createMockCatalogApp(),
                        createMockCatalogApp({
                            id: "data-studio",
                            slug: "data-studio",
                            name: "Data Studio",
                            description:
                                "Explore governed datasets and reports.",
                            category: "Workflow",
                            tags: ["data", "reporting"],
                            icon: "database",
                            iconTone: "info",
                        }),
                    ],
                },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: myAppsProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
