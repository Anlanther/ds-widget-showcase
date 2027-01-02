import {
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { AppChannelSelection } from "@interop/interop";
import {
    channelSelectorChannelSelect,
    createMockPrivateChannel,
    createMockSharedChannel,
} from "../../../../../../storybook";
import { ChannelSelector } from "./channel-selector";

interface ChannelSelectorStoryArgs {
    selection: AppChannelSelection;
    collapsed: boolean;
    canSwitch: boolean;
}

const meta: Meta<ChannelSelectorStoryArgs> = {
    title: "Showcase/Workbench/Channel Selector",
    component: ChannelSelector,
    parameters: {
        docs: {
            description: {
                component: `\`app-channel-selector\` shows the active private or shared app channel and switches it through the select or menu so widgets in this app can share or isolate messages.

### When to use

- Use in the workspace sidebar or drawer to show and change the app channel selection.

### When not to use

- Use \`ds-select\` or \`ds-menu\` directly for unrelated settings.

### How to use

- Set required \`selection\`, optional \`collapsed\` and \`canSwitch\`; listen to \`channelSelect\`.

### Related

- apps/showcase/docs/app-channels.md
- apps/showcase/src/app/features/workbench/components/channel-selector/channel-selector.ts`,
            },
        },
    },
    args: {
        selection: createMockPrivateChannel(),
        collapsed: false,
        canSwitch: true,
    },
    render: (args) => ({
        props: {
            ...args,
            onChannelSelect: channelSelectorChannelSelect,
        },
        template: `
            <div style="padding: var(--ds-space-4);">
                <app-channel-selector
                    [selection]="selection"
                    [collapsed]="collapsed"
                    [canSwitch]="canSwitch"
                    (channelSelect)="onChannelSelect($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<ChannelSelectorStoryArgs>;

export const Default: Story = {};

export const SharedChannel: Story = {
    args: { selection: createMockSharedChannel("blue") },
};

export const SwitchDisabled: Story = {
    args: { canSwitch: false },
};

export const Collapsed: Story = {
    args: { collapsed: true },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
