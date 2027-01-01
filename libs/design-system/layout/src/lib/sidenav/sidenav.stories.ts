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
