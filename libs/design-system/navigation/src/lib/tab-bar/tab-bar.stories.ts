import {
    argsToTemplate,
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsIconButton } from "@design-system/ui";
import { DsTabItem, DsTabs } from "../tabs/tabs";
import { DsTabBar } from "./tab-bar";

const sampleTabs: readonly DsTabItem[] = [
    { id: "overview", label: "Overview" },
    { id: "activity", label: "Activity", badge: 3 },
    { id: "settings", label: "Settings" },
];

const meta: Meta<DsTabBar> = {
    title: "Components/TabBar",
    parameters: {
        docs: {
            description: {
                component: `\`ds-tab-bar\` from \`@design-system/navigation\` renders an application header bar with \`[dsTabBarStart]\` and \`[dsTabBarEnd]\` projection areas, optional stickiness, and elevation.

### When to use

- Use at the top of app shells or panes to host shell navigation and end-aligned actions.

### When not to use

- Use \`ds-tabs\` for in-page peer content switching, \`ds-button-toggle-group\` for local mode switches, and \`ds-sidenav-container\` for vertical navigation.

### How to use

- Set \`position\`, \`elevated\`, and \`ariaLabel\`; project start content with \`[dsTabBarStart]\` and end content with \`[dsTabBarEnd]\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/navigation/docs/design-system-components-navigation.md`,
            },
        },
    },
    component: DsTabBar,
    decorators: [
        moduleMetadata({
            imports: [DsTabs, DsIconButton],
        }),
    ],
    args: {
        position: "static",
        elevated: false,
        ariaLabel: "Primary navigation",
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        position: { control: "select", options: ["static", "sticky"] },
    },
    render: (args) => ({
        props: { ...args, tabs: sampleTabs },
        template: `
      <ds-tab-bar ${argsToTemplate(args)}>
        <span dsTabBarStart><strong>Acme</strong></span>
        <ds-tabs
          dsTabBarEnd
          [tabs]="tabs"
          [activeId]="'overview'"
          [variant]="'pill'"
          [size]="'sm'"
        />
        <ds-icon-button
          dsTabBarEnd
          icon="bell"
          label="Notifications"
          size="sm"
        />
        <ds-icon-button
          dsTabBarEnd
          icon="user"
          label="Account"
          size="sm"
        />
      </ds-tab-bar>
    `,
    }),
};

export default meta;
type Story = StoryObj<DsTabBar>;

export const Default: Story = {};

export const Elevated: Story = {
    args: { elevated: true },
};
