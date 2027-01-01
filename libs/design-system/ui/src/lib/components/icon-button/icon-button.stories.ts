import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsIconButton } from './icon-button';

const meta: Meta<DsIconButton> = {
  title: 'Components/IconButton',
  component: DsIconButton,
  args: {
    icon: 'bell',
    label: 'Notifications',
    variant: 'ghost',
    shape: 'circle',
    type: 'button',
    disabled: false,
    loading: false,
  },
  argTypes: {
    icon: {
      control: 'select',
      options: ['bell', 'user', 'search', 'settings', 'more-horizontal'],
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    shape: { control: 'select', options: ['circle', 'square'] },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    type: { control: 'select', options: ['button', 'submit', 'reset'] },
  },
};

export default meta;
type Story = StoryObj<DsIconButton>;

export const Default: Story = {};

export const WithBadge: Story = {
  args: { icon: 'inbox', label: 'Inbox, 3 unread', badge: 3 },
};

export const Square: Story = {
  args: { icon: 'settings', label: 'Settings', shape: 'square', variant: 'outline' },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const TogglePressed: Story = {
  args: {
    icon: 'star',
    label: 'Favorite',
    pressed: true,
  },
};
