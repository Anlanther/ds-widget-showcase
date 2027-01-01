import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsSpinner } from './spinner';

const meta: Meta<DsSpinner> = {
  title: 'Components/Spinner',
  parameters: {
      docs: {
          description: {
              component: `\`ds-spinner\` from \`@design-system/ui\` renders an accessible rotation spinner with a configurable icon size and label.

### When to use

- Use for compact inline loading indicators inside buttons, tables, panels, and overlays.

### When not to use

- Use \`ds-progress\` for determinate progress, \`ds-empty-state\` for full-body empty or loading states, and \`ds-typing-indicator\` for chat streaming states.

### How to use

- Set \`size\` (an icon size token, pixel value, or CSS length) and \`label\` (default \`Loading\`, exposed as \`aria-label\` with \`role="status"\`); it has no projection slots.
- The spinner respects reduced motion, and its \`size\` controls the icon dimension rather than density; surrounding spacing inherits density.

### Related

- libs/design-system/ui/docs/design-system-components.md`,
          },
      },
  },
  component: DsSpinner,
  args: {
    label: 'Loading',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['inherit', 'xs', 'sm', 'md', 'lg', 'xl'],
      mapping: { inherit: undefined },
    },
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
