import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsMenu } from './menu';

const meta: Meta<DsMenu> = {
  title: 'Overlays/Menu',
  component: DsMenu,
  args: {
    heading: 'Workspace actions',
    ariaLabel: 'Workspace actions',
    triggerLabel: 'Open workspace menu',
    triggerIcon: 'more-horizontal',
    triggerVariant: 'ghost',
    triggerShape: 'circle',
    placement: 'bottom-end',
    selectionMode: 'none',
    closeOnSelect: true,
    size: 'md',
    open: false,
    selectedId: null,
    items: [
      {
        id: 'rename',
        label: 'Rename workspace',
        description: 'Change the display name',
        icon: 'edit',
      },
      {
        id: 'duplicate',
        label: 'Duplicate',
        icon: 'layers',
      },
      {
        id: 'export',
        label: 'Export data',
        icon: 'download',
        meta: 'CSV',
      },
      {
        id: 'delete',
        label: 'Delete workspace',
        icon: 'trash',
        danger: true,
        separatorBefore: true,
      },
    ],
  },
  argTypes: {
    placement: {
      control: 'select',
      options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'],
    },
    selectionMode: { control: 'select', options: ['none', 'single'] },
    triggerVariant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    triggerShape: { control: 'select', options: ['circle', 'square'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    items: { control: 'object' },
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
    heading: 'Component size',
    selectionMode: 'single',
    selectedId: 'md',
    items: [
      { id: 'sm', label: 'Small', description: '16px control height' },
      { id: 'md', label: 'Normal', description: '24px control height' },
      { id: 'lg', label: 'Large', description: '32px control height' },
    ],
  },
};

export const TopStart: Story = {
  args: { open: true, placement: 'top-start' },
};
