import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "@design-system/ui";
import { DsSidenav } from "./sidenav";
import {
    DsSidenavContainer,
    DsSidenavMode,
} from "./sidenav-container";

interface SidenavStoryArgs {
    opened: boolean;
    mode: DsSidenavMode;
    position: "start" | "end";
    size: "sm" | "md" | "lg";
}

const meta: Meta<SidenavStoryArgs> = {
    title: "Layout/Sidenav",
    parameters: {
        docs: {
            description: {
                component: `\`ds-sidenav-container\` from \`@design-system/layout\` pairs a \`ds-sidenav\` aside with main content in \`over\`, \`push\`, or \`side\` modes; \`ds-sidenav\` projects the aside content.

### When to use

- Use for app or workspace navigation that can collapse into an overlay drawer on compact layouts.

### When not to use

- Use \`ds-tab-bar\` or \`ds-tabs\` for horizontal top navigation, \`ds-dialog\` for modal tasks, and \`ds-menu\` for compact command menus.

### How to use

- On \`ds-sidenav-container\`, set two-way \`opened\`, \`mode\`, \`position\`, \`ariaLabel\`, \`closeLabel\`, \`width\`, and \`backdrop\`; project a \`ds-sidenav\` element for the aside and default content for the main area. Call \`open()\`, \`close()\`, or \`toggle()\` programmatically.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/layout/docs/design-system-components-layout.md`,
            },
        },
    },
    args: {
        opened: true,
        mode: "over",
        position: "start",
    },
    argTypes: {
        mode: { control: "inline-radio", options: ["over", "push", "side"] },
        position: { control: "inline-radio", options: ["start", "end"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: {
            imports: [DsSidenavContainer, DsSidenav, DsButton],
        },
        template: `
            <div style="height: 360px; border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-lg); overflow: hidden;">
                <ds-sidenav-container
                    [(opened)]="opened"
                    [mode]="mode"
                    [position]="position"
                    [size]="size"
                    ariaLabel="Workspace navigation"
                >
                    <ds-sidenav>
                        <nav style="display: flex; flex-direction: column; gap: var(--ds-space-1); padding: var(--ds-space-4);">
                            <strong style="padding: var(--ds-space-2);">Workspace</strong>
                            <button type="button" style="text-align: left; padding: var(--ds-space-2); border: none; border-radius: var(--ds-radius-md); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary);">Overview</button>
                            <button type="button" style="text-align: left; padding: var(--ds-space-2); border: none; border-radius: var(--ds-radius-md); background: transparent;">Projects</button>
                            <button type="button" style="text-align: left; padding: var(--ds-space-2); border: none; border-radius: var(--ds-radius-md); background: transparent;">Settings</button>
                        </nav>
                    </ds-sidenav>

                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-4); padding: var(--ds-space-5);">
                        <ds-button variant="secondary" (clicked)="opened = !opened">
                            Toggle navigation
                        </ds-button>
                        <p style="margin: 0; color: var(--ds-color-text-muted);">
                            Main content area. Toggle the navigation to see the sidenav behavior.
                        </p>
                    </div>
                </ds-sidenav-container>
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<SidenavStoryArgs>;

export const Over: Story = {};

export const Docked: Story = {
    args: { mode: "side" },
};
