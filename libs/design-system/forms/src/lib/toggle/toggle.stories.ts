import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsToggle } from './toggle';

const meta: Meta<DsToggle> = {
  title: 'Forms/Toggle',
  parameters: {
      docs: {
          description: {
              component: `\`ds-toggle\` from \`@design-system/forms\` is a switch control that renders a button with the shared \`ds-switch-indicator\` and implements \`ControlValueAccessor\`.

### When to use

- Use for binary settings that take effect immediately, such as enabling a preference or feature.

### When not to use

- Use \`ds-checkbox\` for binary choices within a form submission or multi-select lists.
- Use \`ds-radio-group\` or \`ds-button-toggle-group\` for mutually exclusive choices.

### How to use

- Set \`label\`, \`description\`, two-way \`checked\`, \`disabled\`, \`ariaLabel\`, and form state inputs; listen to \`changed\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-controls.md`,
          },
      },
  },
  component: DsToggle,
  args: {
    label: 'Email notifications',
    description: 'Receive a digest when someone mentions you.',
    checked: false,
    disabled: false,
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
