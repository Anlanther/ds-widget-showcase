import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsIcon } from './icon';

const meta: Meta<DsIcon> = {
  title: 'Components/Icon',
  component: DsIcon,
  args: {
    name: 'bell',
    size: 'md',
    strokeWidth: 1.75,
  },
  argTypes: {
    name: {
      control: 'select',
      options: [
        'bell',
        'user',
        'users',
        'search',
        'settings',
        'home',
        'check',
        'alert-triangle',
        'info',
      ],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    color: { control: 'color' },
    strokeWidth: {
      control: { type: 'range', min: 0.5, max: 3, step: 0.25 },
    },
  },
};

export default meta;
type Story = StoryObj<DsIcon>;

export const Default: Story = {};

export const Large: Story = {
  args: { name: 'sparkles', size: 'lg' },
};

export const WithLabel: Story = {
  args: { name: 'info', size: 'lg', label: 'Information' },
};
