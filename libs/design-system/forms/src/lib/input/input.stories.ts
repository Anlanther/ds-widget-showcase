import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsInput } from './input';

const meta: Meta<DsInput> = {
  title: 'Forms/Input',
  parameters: {
      docs: {
          description: {
              component: `\`ds-input\` from \`@design-system/forms\` is a single-line text and numeric input with label, hint, error, clear, icon, and Angular forms support.

### When to use

- Use for single-line text, email, password, search, URL, telephone, and numeric entry fields.

### When not to use

- Use \`ds-select\` or \`ds-autocomplete\` for choosing from options, and \`ds-toggle\` or \`ds-checkbox\` for booleans.
- Use \`ds-composer\` or \`ds-rich-text-editor\` for multi-line content.

### How to use

- Set \`label\`, \`hint\`, \`error\`, \`placeholder\`, \`type\`, two-way \`value\`, and native attributes such as \`min\`, \`max\`, \`step\`, \`maxlength\`, and \`autocomplete\`; use \`prefixIcon\`, \`suffixIcon\`, \`clearable\`, and form state inputs. Listen to \`cleared\`, \`submitted\`, \`focused\`, and \`blurred\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-controls.md`,
          },
      },
  },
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
