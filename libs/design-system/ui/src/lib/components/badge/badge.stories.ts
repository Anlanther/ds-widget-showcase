import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsBadge } from './badge';

const meta: Meta<DsBadge> = {
  title: 'Components/Badge',
  parameters: {
      docs: {
          description: {
              component: `\`ds-badge\` from \`@design-system/ui\` is a compact status, count, or metadata label with tone variants, an optional icon or dot, and optional removal.

### When to use

- Use for short status labels, counts, tags, and metadata inside cards, lists, headers, and table cells.

### When not to use

- Use \`ds-chip\` or \`ds-chip-list\` for interactive selection or filtering.
- Use \`ds-banner\` for full-width callouts, and \`ds-button\` for commands.

### How to use

- Set \`label\` or project content, choose \`variant\`, and add \`icon\`, \`dot\`, \`pill\`, \`removable\`, or \`removeLabel\` as needed; \`removed\` emits when the remove button is activated.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components.md`,
          },
      },
  },
  component: DsBadge,
  args: {
    label: 'Beta',
    variant: 'primary',
    pill: true,
    dot: false,
    removable: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'neutral',
        'primary',
        'success',
        'warning',
        'danger',
        'info',
        'outline',
      ],
    },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    label: { control: 'text' },
    icon: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<DsBadge>;

export const Primary: Story = {};

export const Neutral: Story = {
  args: { label: 'Draft', variant: 'neutral' },
};

export const Success: Story = {
  args: { label: 'Active', variant: 'success', icon: 'check' },
};

export const Warning: Story = {
  args: { label: 'Pending', variant: 'warning', dot: true },
};

export const Danger: Story = {
  args: { label: 'Failed', variant: 'danger', dot: true },
};

export const Info: Story = {
  args: { label: 'New', variant: 'info', icon: 'sparkles' },
};

export const Outline: Story = {
  args: { label: 'Archived', variant: 'outline' },
};

export const Removable: Story = {
  args: { label: 'Filter: active', variant: 'primary', removable: true },
};

export const Square: Story = {
  args: { label: 'v2', variant: 'neutral', pill: false },
};
