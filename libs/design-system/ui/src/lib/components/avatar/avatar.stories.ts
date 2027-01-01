import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsAvatar } from './avatar';

const meta: Meta<DsAvatar> = {
  title: 'Components/Avatar',
  component: DsAvatar,
  args: {
    name: 'Ada Lovelace',
    tone: 'primary',
  },
  argTypes: {
    tone: {
      control: 'select',
      options: [
        'primary',
        'accent',
        'success',
        'warning',
        'danger',
        'info',
        'neutral',
      ],
    },
    status: {
      control: 'select',
      options: ['online', 'away', 'busy', 'offline'],
    },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    icon: {
      control: 'select',
      options: ['user', 'users', 'shield', 'sparkles'],
    },
  },
};

export default meta;
type Story = StoryObj<DsAvatar>;

export const Initials: Story = {};

export const SingleName: Story = {
  args: { name: 'Grace' },
};

export const WithStatus: Story = {
  args: { status: 'online', tone: 'success' },
};

export const Busy: Story = {
  args: { name: 'Alan Turing', status: 'busy', tone: 'warning' },
};

export const Icon: Story = {
  args: { name: 'Support team', icon: 'users', tone: 'accent' },
};
