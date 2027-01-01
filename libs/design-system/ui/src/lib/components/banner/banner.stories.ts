import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsIconButton } from "../icon-button/icon-button";
import { DsBanner, DsBannerAction } from "./banner";

const meta: Meta<DsBanner> = {
    title: "Components/Banner",
    component: DsBanner,
    args: {
        tone: "info",
        icon: "alert-triangle",
        role: "status",
    },
    argTypes: {
        tone: {
            control: "select",
            options: ["info", "success", "warning", "danger"],
        },
        icon: { control: "text" },
        role: { control: "select", options: ["status", "alert", "note"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: {
            imports: [DsBanner, DsBannerAction, DsIconButton],
        },
        template: `
            <ds-banner [tone]="tone" [icon]="icon" [role]="role" [size]="size">
                This is a {{ tone }} banner message.
                <ds-icon-button
                    dsBannerAction
                    icon="x"
                    label="Dismiss"
                    size="sm"
                />
            </ds-banner>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsBanner>;

export const Info: Story = {};

export const Success: Story = {
    args: { tone: "success", icon: "check" },
};

export const Warning: Story = {
    args: { tone: "warning" },
};

export const Danger: Story = {
    args: { tone: "danger", role: "alert" },
};
