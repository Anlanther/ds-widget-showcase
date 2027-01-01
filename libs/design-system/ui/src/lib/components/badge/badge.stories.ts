import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsBadge } from './badge';

const meta: Meta<DsBadge> = {
  title: 'Components/Badge',
  component: DsBadge,
  args: {
    label: 'Beta',
    variant: 'primary',
    pill: true,
    dot: false,
    removable: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'neutral',
        'primary',
        'success',
        'warning',
        'danger',
        'info',
        'outline',
      ],
    },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    label: { control: 'text' },
    icon: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<DsBadge>;

export const Primary: Story = {};

export const Neutral: Story = {
  args: { label: 'Draft', variant: 'neutral' },
};

export const Success: Story = {
  args: { label: 'Active', variant: 'success', icon: 'check' },
};

export const Warning: Story = {
  args: { label: 'Pending', variant: 'warning', dot: true },
};

export const Danger: Story = {
  args: { label: 'Failed', variant: 'danger', dot: true },
};

export const Info: Story = {
  args: { label: 'New', variant: 'info', icon: 'sparkles' },
};

export const Outline: Story = {
  args: { label: 'Archived', variant: 'outline' },
};

export const Removable: Story = {
  args: { label: 'Filter: active', variant: 'primary', removable: true },
};

export const Square: Story = {
  args: { label: 'v2', variant: 'neutral', pill: false },
};
