import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import { WidgetCatalog } from "../../../core/federation/widget-catalog";
import {
    accessStoryProviders,
    createWidgetCatalogStub,
    oauthApiStoryProviders,
    type AccessServiceStubOptions,
    type OAuthApiStubOptions,
    type WidgetCatalogStubOptions,
} from "../../../../../storybook";
import { ReleaseDetailsPanel } from "./release-details-panel";

interface ReleaseDetailsPanelStoryArgs {
    runtimeLabel: string;
    active: boolean;
}

interface ReleaseDetailsProviderOptions {
    readonly access?: AccessServiceStubOptions;
    readonly oauth?: OAuthApiStubOptions;
    readonly catalog?: WidgetCatalogStubOptions;
}

function releasePanelProviders(
    options: ReleaseDetailsProviderOptions = {},
): Provider[] {
    return [
        ...accessStoryProviders(options.access ?? {}),
        ...oauthApiStoryProviders(options.oauth ?? {}),
        {
            provide: WidgetCatalog,
            useValue: createWidgetCatalogStub(options.catalog ?? {}),
        },
    ];
}

const meta: Meta<ReleaseDetailsPanelStoryArgs> = {
    title: "Showcase/Shell/Release Details Panel",
    component: ReleaseDetailsPanel,
    parameters: {
        docs: {
            description: {
                component: `\`app-release-details-panel\` shows the running app details, loaded widget catalogue entries and failures, and admin OAuth token actions.

### When to use

- Use inside \`app-shell-release-details\` or another diagnostics surface that shows release details.

### When not to use

- Use \`app-shell-release-details\` when a popover trigger is also needed.

### How to use

- Set required \`runtimeLabel\` and optional \`active\`; active loads admin OAuth tokens for workspace admins.

### Related

- apps/showcase/docs/top-bar-controls.md
- apps/showcase/src/app/shell/components/shell-release-details/release-details-panel.ts`,
            },
        },
    },
    args: {
        runtimeLabel: "Local",
        active: false,
    },
};

export default meta;
type Story = StoryObj<ReleaseDetailsPanelStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: releasePanelProviders() })],
};

export const ActiveAdmin: Story = {
    args: { active: true },
    decorators: [
        applicationConfig({
            providers: releasePanelProviders({
                oauth: {
                    adminTokens: {
                        tokenType: "Bearer",
                        sessionToken: "session-token",
                        accessToken: "access-token",
                        expiresAt: 1798761600000,
                        clientId: "showcase",
                        userId: "user-ada",
                    },
                },
            }),
        }),
    ],
};

export const NonAdmin: Story = {
    args: { active: true },
    decorators: [
        applicationConfig({
            providers: releasePanelProviders({
                access: { role: null },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: releasePanelProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
