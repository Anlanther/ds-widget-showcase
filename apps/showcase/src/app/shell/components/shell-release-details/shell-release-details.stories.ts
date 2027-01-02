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
} from "../../../../../storybook";
import { ShellReleaseDetails } from "./shell-release-details";

function shellReleaseDetailsProviders(): Provider[] {
    return [
        ...accessStoryProviders(),
        ...oauthApiStoryProviders(),
        {
            provide: WidgetCatalog,
            useValue: createWidgetCatalogStub(),
        },
    ];
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Shell/Release Details",
    component: ShellReleaseDetails,
    parameters: {
        docs: {
            description: {
                component: `\`app-shell-release-details\` opens the release and runtime details popover from the shell help control, showing the runtime label badge and details panel.

### When to use

- Use in the shell top bar to expose runtime, catalogue, and release information.

### When not to use

- Use \`app-release-details-panel\` inside another surface when no popover trigger is needed.

### How to use

- It takes no inputs; the trigger opens the popover and passes its open state to the panel.

### Related

- apps/showcase/docs/top-bar-controls.md
- apps/showcase/src/app/shell/components/shell-release-details/shell-release-details.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [
        applicationConfig({
            providers: shellReleaseDetailsProviders(),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({
            providers: shellReleaseDetailsProviders(),
        }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
