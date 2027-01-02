import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import { ActivatedRoute, convertToParamMap } from "@angular/router";
import {
    authServiceStoryProviders,
    routerStoryProviders,
    type AuthServiceStubOptions,
} from "../../../../storybook";
import { AuthCallbackPage } from "./auth-callback-page";

function callbackProviders(
    options: {
        readonly auth?: AuthServiceStubOptions;
        readonly queryParams?: Readonly<Record<string, string>>;
    } = {},
): Provider[] {
    const queryParams = options.queryParams ?? {
        code: "demo-code",
        state: "demo-state",
    };
    return [
        ...authServiceStoryProviders({
            completePending: true,
            ...options.auth,
        }),
        ...routerStoryProviders(),
        {
            provide: ActivatedRoute,
            useValue: {
                snapshot: {
                    queryParamMap: convertToParamMap(queryParams),
                },
            },
        },
    ];
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Auth/Auth Callback Page",
    component: AuthCallbackPage,
    parameters: {
        docs: {
            description: {
                component: `\`app-auth-callback-page\` validates the OAuth authorization code and state from the callback query parameters, completes sign-in, and redirects or shows an error state.

### When to use

- Use on the OAuth callback route reached after a persona authorizes a sign-in request.

### When not to use

- Use \`app-authorize-page\` for choosing a demo identity.

### How to use

- It takes no inputs and reads \`code\` and \`state\` from \`ActivatedRoute\` query parameters; it calls \`AuthService.completeAuthorization\` and redirects through \`Router\`.

### Related

- apps/showcase/docs/auth-and-access.md
- apps/showcase/src/app/features/auth/auth-callback-page.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: callbackProviders() })],
};

export const MissingParameters: Story = {
    decorators: [
        applicationConfig({
            providers: callbackProviders({
                queryParams: {},
                auth: { completePending: false },
            }),
        }),
    ],
};

export const CompletingError: Story = {
    decorators: [
        applicationConfig({
            providers: callbackProviders({
                auth: {
                    completePending: false,
                    completeError:
                        "The sign-in response could not be validated.",
                },
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: callbackProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
