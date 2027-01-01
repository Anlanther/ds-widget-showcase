import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsInput } from './input';

const meta: Meta<DsInput> = {
  title: 'Forms/Input',
  component: DsInput,
  args: {
    label: 'Email address',
    placeholder: 'name@example.com',
    hint: 'We will never share your email.',
    type: 'email',
    value: '',
    disabled: false,
    readonly: false,
    required: false,
    clearable: false,
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'number', 'url', 'tel'],
    },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    prefixIcon: { control: 'text' },
    suffixIcon: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<DsInput>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: {
    label: 'Search',
    type: 'search',
    placeholder: 'Search projects',
    prefixIcon: 'search',
    hint: undefined,
    value: '',
  },
};

export const Clearable: Story = {
  args: {
    label: 'Project name',
    type: 'text',
    value: 'Design system',
    clearable: true,
    hint: undefined,
  },
};

export const WithError: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    value: 'not-an-email',
    error: 'Enter a valid email address.',
    hint: undefined,
    required: true,
  },
};

export const Disabled: Story = {
  args: { value: 'ada@example.com', disabled: true },
};

export const ReadOnly: Story = {
  args: { value: 'ada@example.com', readonly: true },
};
