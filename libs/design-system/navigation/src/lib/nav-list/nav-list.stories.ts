import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsNavList } from './nav-list';

const meta: Meta<DsNavList> = {
  title: 'Components/NavList',
  parameters: {
      docs: {
          description: {
              component: `\`ds-nav-list\` from \`@design-system/navigation\` renders a vertical navigation list from \`DsNavItem\` entries with active state, optional heading, pill or plain variants, and collapsed mode.

### When to use

- Use for app, workspace, or section navigation where items select a destination or view.

### When not to use

- Use \`ds-list\` for content rows that are not primary navigation, \`ds-tabs\` for peer content sections in a page, and \`ds-menu\` for compact command menus.

### How to use

- Set \`items\`, two-way \`activeId\`, \`heading\`, \`ariaLabel\`, \`variant\`, and \`collapsed\`; listen to \`itemSelect\`.
- It has no projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/navigation/docs/design-system-components-navigation.md`,
          },
      },
  },
  component: DsNavList,
  args: {
    heading: 'Workspace',
    ariaLabel: 'Workspace navigation',
    variant: 'pill',
    activeId: 'overview',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        icon: 'home',
        description: 'Summary and recent activity',
      },
      {
        id: 'members',
        label: 'Members',
        icon: 'users',
        badge: 12,
      },
      {
        id: 'billing',
        label: 'Billing',
        icon: 'database',
        badge: 'Pro',
        badgeVariant: 'success',
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: 'settings',
        disabled: true,
      },
    ],
  },
  argTypes: {
    variant: { control: 'select', options: ['pill', 'plain'] },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    items: { control: 'object' },
    activeId: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<DsNavList>;

export const Default: Story = {};

export const Plain: Story = {
  args: { variant: 'plain' },
};
