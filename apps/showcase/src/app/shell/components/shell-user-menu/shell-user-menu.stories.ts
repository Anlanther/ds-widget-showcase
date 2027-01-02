import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import { provideRouter } from "@angular/router";
import {
    accessStoryProviders,
    authServiceStoryProviders,
    designSystemPreferencesStoryProviders,
    type AccessServiceStubOptions,
    type AuthServiceStubOptions,
} from "../../../../../storybook";
import { ShellUserMenu } from "./shell-user-menu";

function shellUserMenuProviders(options: {
    readonly access?: AccessServiceStubOptions;
    readonly auth?: AuthServiceStubOptions;
} = {}): Provider[] {
    return [
        provideRouter([]),
        ...accessStoryProviders(options.access ?? {}),
        ...authServiceStoryProviders(options.auth ?? {}),
        ...designSystemPreferencesStoryProviders(),
    ];
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Shell/User Menu",
    component: ShellUserMenu,
    parameters: {
        docs: {
            description: {
                component: `\`app-shell-user-menu\` opens the account menu with the signed-in user, role and group chips, token library, color scheme, component size, and logout actions.

### When to use

- Use in the shell top bar for account and display settings.

### When not to use

- Use \`ds-menu\` directly for unrelated command menus.

### How to use

- It takes no inputs and reads the session from \`AuthService\`, capabilities from \`AccessService\`, and display settings through \`DesignSystemPreferencesService\`.

### Related

- apps/showcase/docs/top-bar-controls.md
- apps/showcase/src/app/shell/components/shell-user-menu/shell-user-menu.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: shellUserMenuProviders() }),
    ],
};

export const SignedOut: Story = {
    decorators: [
        applicationConfig({
            providers: shellUserMenuProviders({
                auth: { session: null },
                access: { role: null },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: shellUserMenuProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
