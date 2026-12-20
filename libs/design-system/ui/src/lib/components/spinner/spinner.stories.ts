import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsSpinner } from './spinner';

const meta: Meta<DsSpinner> = {
  title: 'Components/Spinner',
  component: DsSpinner,
  args: {
    label: 'Loading',
    size: 'md',
  },
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
  },
};

export default meta;
type Story = StoryObj<DsSpinner>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: 'sm', label: 'Loading small' },
};

export const Large: Story = {
  args: { size: 'xl', label: 'Loading large' },
};
