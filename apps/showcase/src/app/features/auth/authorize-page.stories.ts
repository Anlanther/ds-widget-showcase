import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import { provideRouter } from "@angular/router";
import {
    authServiceStoryProviders,
    oauthApiStoryProviders,
    type AuthServiceStubOptions,
    type OAuthApiStubOptions,
} from "../../../../storybook";
import { AuthorizePage } from "./authorize-page";

function authorizeProviders(options: {
    readonly auth?: AuthServiceStubOptions;
    readonly oauth?: OAuthApiStubOptions;
} = {}): Provider[] {
    return [
        ...authServiceStoryProviders({
            pendingAuthorization: true,
            ...options.auth,
        }),
        ...oauthApiStoryProviders(options.oauth ?? {}),
        provideRouter([]),
    ];
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Auth/Authorize Page",
    component: AuthorizePage,
    parameters: {
        docs: {
            description: {
                component: `\`app-authorize-page\` lists mock OAuth personas so a user can choose a demo identity and start a session with the backend-computed role, groups, capabilities, and access.

### When to use

- Use on the mock OAuth authorize route when a sign-in request is in progress.

### When not to use

- Use \`app-auth-callback-page\` for the callback route and \`app-shell-user-menu\` for the signed-in account menu.

### How to use

- It takes no inputs; personas come from \`OAuthApi.listPersonas\` and sign-in calls \`AuthService.authorizeWithPersona\`.

### Related

- apps/showcase/docs/auth-and-access.md
- apps/showcase/src/app/features/auth/authorize-page.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: authorizeProviders() }),
    ],
};

export const LoadingPersonas: Story = {
    decorators: [
        applicationConfig({
            providers: authorizeProviders({ oauth: { personasPending: true } }),
        }),
    ],
};

export const PersonasError: Story = {
    decorators: [
        applicationConfig({
            providers: authorizeProviders({
                oauth: {
                    personasError: "The mock identities could not be loaded.",
                },
            }),
        }),
    ],
};

export const NoPendingRequest: Story = {
    decorators: [
        applicationConfig({
            providers: authorizeProviders({
                auth: { pendingAuthorization: false },
            }),
        }),
    ],
};

export const AuthorizeError: Story = {
    decorators: [
        applicationConfig({
            providers: authorizeProviders({
                auth: {
                    authorizeError: "The mock sign-in could not be completed.",
                },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: authorizeProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
