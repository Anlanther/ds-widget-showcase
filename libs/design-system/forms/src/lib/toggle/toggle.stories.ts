import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsToggle } from './toggle';

const meta: Meta<DsToggle> = {
  title: 'Forms/Toggle',
  component: DsToggle,
  args: {
    label: 'Email notifications',
    description: 'Receive a digest when someone mentions you.',
    checked: false,
    size: 'md',
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<DsToggle>;

export const Default: Story = {};

export const Checked: Story = {
  args: { checked: true },
};

export const Disabled: Story = {
  args: { checked: true, disabled: true },
};

export const LabelOnly: Story = {
  args: {
    label: 'Compact mode',
    description: undefined,
  },
};
