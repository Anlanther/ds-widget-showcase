import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsAvatar } from './avatar';

const meta: Meta<DsAvatar> = {
  title: 'Components/Avatar',
  parameters: {
      docs: {
          description: {
              component: `\`ds-avatar\` from \`@design-system/ui\` shows a person or entity identity as initials or an icon, with an optional status indicator.

### When to use

- Use for people, teams, or entities in headers, lists, message bubbles, and menus when a compact identity marker is needed.

### When not to use

- Use \`ds-icon-tile\` for non-person entities that need a tile-style icon.
- Use \`ds-badge\` for status labels without identity, or \`ds-icon\` for purely decorative icons.

### How to use

- Set \`name\` for initials and the default accessible label, and optionally \`tone\`, \`icon\`, \`status\`, and \`ariaLabel\`.
- It has no content projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components.md`,
          },
      },
  },
  component: DsAvatar,
  args: {
    name: 'Ada Lovelace',
    tone: 'primary',
  },
  argTypes: {
    tone: {
      control: 'select',
      options: [
        'primary',
        'accent',
        'success',
        'warning',
        'danger',
        'info',
        'neutral',
      ],
    },
    status: {
      control: 'select',
      options: ['online', 'away', 'busy', 'offline'],
    },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    icon: {
      control: 'select',
      options: ['user', 'users', 'shield', 'sparkles'],
    },
  },
};

export default meta;
type Story = StoryObj<DsAvatar>;

export const Initials: Story = {};

export const SingleName: Story = {
  args: { name: 'Grace' },
};

export const WithStatus: Story = {
  args: { status: 'online', tone: 'success' },
};

export const Busy: Story = {
  args: { name: 'Alan Turing', status: 'busy', tone: 'warning' },
};

export const Icon: Story = {
  args: { name: 'Support team', icon: 'users', tone: 'accent' },
};
