import {
  argsToTemplate,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { DsDivider } from './divider';

const meta: Meta<DsDivider> = {
  title: 'Layout/Divider',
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
