import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DsIconButton } from './icon-button';

const meta: Meta<DsIconButton> = {
  title: 'Components/IconButton',
  parameters: {
      docs: {
          description: {
              component: `\`ds-icon-button\` from \`@design-system/ui\` is an accessible icon-only button with button variants, shapes, loading and pressed states, badge support, and ARIA popup state inputs.

### When to use

- Use for compact icon-only actions such as close, menu triggers, navigation controls, and toolbar buttons with an accessible \`label\`.

### When not to use

- Use \`ds-button\` when the action has a visible text label.
- Use \`ds-tabs\`, \`ds-nav-list\`, or \`ds-list-item\` for navigation destinations.

### How to use

- Set required \`icon\` and \`label\`, plus \`variant\`, \`shape\`, \`type\`, \`disabled\`, \`loading\`, \`pressed\`, \`badge\`, \`loadingLabel\`, \`hasPopup\`, \`expanded\`, and \`controls\` as needed; \`clicked\` emits for enabled, non-loading clicks, and \`focus()\` returns focus programmatically.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components.md`,
          },
      },
  },
  component: DsIconButton,
  args: {
    icon: 'bell',
    label: 'Notifications',
    variant: 'ghost',
    shape: 'circle',
    type: 'button',
    disabled: false,
    loading: false,
  },
  argTypes: {
    icon: {
      control: 'select',
      options: ['bell', 'user', 'search', 'settings', 'more-horizontal'],
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    shape: { control: 'select', options: ['circle', 'square'] },
    size: {
      control: 'select',
      options: ['inherit', 'sm', 'md', 'lg'],
      mapping: { inherit: undefined },
    },
    type: { control: 'select', options: ['button', 'submit', 'reset'] },
  },
};

export default meta;
type Story = StoryObj<DsIconButton>;

export const Default: Story = {};

export const WithBadge: Story = {
  args: { icon: 'inbox', label: 'Inbox, 3 unread', badge: 3 },
};

export const Square: Story = {
  args: { icon: 'settings', label: 'Settings', shape: 'square', variant: 'outline' },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const TogglePressed: Story = {
  args: {
    icon: 'star',
    label: 'Favorite',
    pressed: true,
  },
};
