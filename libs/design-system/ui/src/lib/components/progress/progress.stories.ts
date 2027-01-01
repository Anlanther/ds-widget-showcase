import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsProgress } from './progress';

const meta: Meta<DsProgress> = {
  title: 'Components/Progress',
  parameters: {
      docs: {
          description: {
              component: `\`ds-progress\` from \`@design-system/ui\` is a linear progress indicator with an optional label, value display, variants, and indeterminate mode.

### When to use

- Use for determinate task or upload progress and indeterminate busy states that need a visible progress bar.

### When not to use

- Use \`ds-spinner\` for compact loading indicators, and \`ds-empty-state\` with \`loading\` for full-body loading states.
- Use \`ds-banner\` for status messages.

### How to use

- Set \`value\`, \`max\`, \`label\`, \`showValue\`, \`variant\`, \`indeterminate\`, and \`ariaLabel\`; it has no content projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-display.md`,
          },
      },
  },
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
