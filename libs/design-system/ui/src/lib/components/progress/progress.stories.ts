import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsProgress } from './progress';

const meta: Meta<DsProgress> = {
  title: 'Components/Progress',
  component: DsProgress,
  args: {
    value: 60,
    max: 100,
    label: 'Uploading files',
    showValue: true,
    variant: 'primary',
    indeterminate: false,
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    variant: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'danger'],
    },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
  },
};

export default meta;
type Story = StoryObj<DsProgress>;

export const Default: Story = {};

export const Success: Story = {
  args: { value: 100, variant: 'success', label: 'Complete' },
};

export const Warning: Story = {
  args: { value: 75, variant: 'warning', label: 'Storage used' },
};

export const Danger: Story = {
  args: { value: 92, variant: 'danger', label: 'Quota exceeded' },
};

export const Indeterminate: Story = {
  args: { indeterminate: true, label: 'Loading results' },
};
