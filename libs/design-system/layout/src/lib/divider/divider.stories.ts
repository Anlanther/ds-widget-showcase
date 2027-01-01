import {
  argsToTemplate,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { DsDivider } from './divider';

const meta: Meta<DsDivider> = {
  title: 'Layout/Divider',
  parameters: {
      docs: {
          description: {
              component: `\`ds-divider\` from \`@design-system/layout\` renders a visual separator rule, horizontal or vertical, with an optional label on horizontal dividers.

### When to use

- Use to separate groups of content or toolbar sections where a visual boundary improves scanability.

### When not to use

- Use \`ds-stack\` or \`ds-inline\` gap tokens for pure spacing, and \`ds-header\` for section titles.
- Do not use dividers as decorative emphasis.

### How to use

- Set \`orientation\`, \`inset\`, and \`label\`; the host exposes \`role="separator"\` and orientation attributes.
- It has no projection slots and no density \`size\` input; rules and inset spacing follow the surrounding density tokens.

### Related

- libs/design-system/layout/docs/design-system-components-layout.md`,
          },
      },
  },
  component: DsDivider,
  args: {
    orientation: 'horizontal',
    inset: 'none',
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    inset: { control: 'select', options: ['none', 'sm', 'md'] },
    label: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<DsDivider>;

export const Default: Story = {};

export const WithLabel: Story = {
  args: { label: 'or' },
};

export const Inset: Story = {
  args: { inset: 'md' },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 12px; height: 96px;">
        <span>Left</span>
        <ds-divider ${argsToTemplate(args)} />
        <span>Right</span>
      </div>
    `,
  }),
};
