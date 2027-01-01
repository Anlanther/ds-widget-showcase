import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsAvatar } from "@design-system/ui";
import { DsMenu, DsMenuHeader } from "./menu";

const meta: Meta<DsMenu> = {
    title: "Overlays/Menu",
    component: DsMenu,
    args: {
        heading: "Workspace actions",
        ariaLabel: "Workspace actions",
        triggerLabel: "Open workspace menu",
        triggerIcon: "more-horizontal",
        triggerVariant: "ghost",
        triggerShape: "circle",
        placement: "bottom-end",
        selectionMode: "none",
        closeOnSelect: true,
        open: false,
        selectedId: null,
        items: [
            {
                id: "rename",
                label: "Rename workspace",
                description: "Change the display name",
                icon: "edit",
            },
            {
                id: "duplicate",
                label: "Duplicate",
                icon: "layers",
            },
            {
                id: "export",
                label: "Export data",
                icon: "download",
                meta: "CSV",
            },
            {
                id: "delete",
                label: "Delete workspace",
                icon: "trash",
                danger: true,
                separatorBefore: true,
            },
        ],
    },
    argTypes: {
        placement: {
            control: "select",
            options: ["bottom-start", "bottom-end", "top-start", "top-end"],
        },
        selectionMode: { control: "select", options: ["none", "single"] },
        triggerVariant: {
            control: "select",
            options: ["primary", "secondary", "outline", "ghost", "danger"],
        },
        triggerShape: { control: "select", options: ["circle", "square"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        items: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsMenu>;

export const Default: Story = {};

export const Open: Story = {
    args: { open: true },
};

export const SingleSelection: Story = {
    args: {
        open: true,
        heading: "Component size",
        selectionMode: "single",
        selectedId: "md",
        items: [
            { id: "sm", label: "Small", description: "16px control height" },
            { id: "md", label: "Normal", description: "24px control height" },
            { id: "lg", label: "Large", description: "32px control height" },
        ],
    },
};

export const TopStart: Story = {
    args: { open: true, placement: "top-start" },
};

export const ToggleItems: Story = {
    args: {
        open: true,
        heading: "Display",
        items: [
            {
                id: "dark-mode",
                label: "Dark mode",
                icon: "moon",
                checked: true,
                closeOnSelect: false,
            },
            {
                id: "compact-rows",
                label: "Compact rows",
                description: "Use tighter row spacing",
                checked: false,
                closeOnSelect: false,
            },
            {
                id: "reset",
                label: "Reset display",
                separatorBefore: true,
            },
        ],
    },
};

export const HeaderSlot: Story = {
    args: { open: true, heading: undefined },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsMenu, DsMenuHeader, DsAvatar] },
        template: `
      <ds-menu
        [items]="items"
        [open]="open"
        [ariaLabel]="ariaLabel"
        [triggerIcon]="triggerIcon"
        [triggerLabel]="triggerLabel"
        [triggerVariant]="triggerVariant"
        [triggerShape]="triggerShape"
        [placement]="placement"
        [selectionMode]="selectionMode"
        [size]="size"
      >
        <div
          dsMenuHeader
          style="display: flex; flex-direction: column; gap: var(--ds-space-2);"
        >
          <div
            style="display: flex; align-items: center; gap: var(--ds-space-2);"
          >
            <span aria-hidden="true"><ds-avatar name="Ada Lovelace" /></span>
            <span style="font-weight: var(--ds-font-weight-semibold);">
              Ada Lovelace
            </span>
          </div>
          <div
            style="display: flex; flex-wrap: wrap; gap: var(--ds-space-1);"
          >
            <span
              style="padding: 0 var(--ds-space-2); border: 1px solid var(--ds-color-primary-border); border-radius: var(--ds-radius-full); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary); font-size: var(--ds-font-size-sm);"
            >
              Workspace admin
            </span>
            <span
              style="padding: 0 var(--ds-space-2); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-full); background: var(--ds-color-surface); color: var(--ds-color-text); font-size: var(--ds-font-size-sm);"
            >
              design-system
            </span>
          </div>
        </div>
      </ds-menu>
    `,
    }),
};
