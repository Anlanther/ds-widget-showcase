import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsSwitchIndicator } from './switch-indicator';

const meta: Meta<DsSwitchIndicator> = {
  title: 'Components/Switch Indicator',
  component: DsSwitchIndicator,
  args: {
    checked: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
  },
};

export default meta;
type Story = StoryObj<DsSwitchIndicator>;

export const Off: Story = {};

export const On: Story = {
  args: { checked: true },
};
