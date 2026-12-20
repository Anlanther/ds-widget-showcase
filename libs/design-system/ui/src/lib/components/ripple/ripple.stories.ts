import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "../button/button";
import { DsIconButton } from "../icon-button/icon-button";
import { DsRipple } from "./ripple";

const meta: Meta = {
    title: "Components/Ripple",
    render: () => ({
        props: {},
        moduleMetadata: {
            imports: [DsRipple, DsButton, DsIconButton],
        },
        template: `
            <div style="display: flex; align-items: center; gap: var(--ds-space-4); flex-wrap: wrap; padding: var(--ds-space-6);">
                <ds-button dsRipple>Primary ripple</ds-button>
                <ds-button dsRipple variant="secondary">Secondary ripple</ds-button>
                <ds-button dsRipple dsRippleColor="var(--ds-color-primary)">Custom ripple colour</ds-button>
                <ds-button dsRipple [dsRippleCentered]="true">Centered ripple</ds-button>
                <ds-icon-button dsRipple icon="star" label="Favourite" dsRippleUnbounded />
                <button
                    type="button"
                    dsRipple
                    style="padding: var(--ds-space-3) var(--ds-space-4); border: 1px solid var(--ds-color-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-color-surface); cursor: pointer;"
                >
                    Native button ripple
                </button>
                <ds-button dsRipple [dsRippleDisabled]="true" disabled>Disabled</ds-button>
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
