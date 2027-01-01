import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsSwitchIndicator } from './switch-indicator';

const meta: Meta<DsSwitchIndicator> = {
  title: 'Components/Switch Indicator',
  parameters: {
      docs: {
          description: {
              component: `\`ds-switch-indicator\` from \`@design-system/ui\` renders the presentational switch track and thumb used by switch-like controls such as \`ds-toggle\` and toggle menu items.

### When to use

- Use inside a custom switch-like control that owns its own role, checked state, and keyboard behavior.

### When not to use

- Use \`ds-toggle\` for a complete standalone switch and \`ds-checkbox\` for binary form choices.
- Use \`ds-radio-group\` or \`ds-button-toggle-group\` for exclusive choices.

### How to use

- Set \`checked\` to move the thumb and switch the track on; the host is \`aria-hidden="true"\` and has no projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components.md`,
          },
      },
  },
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
