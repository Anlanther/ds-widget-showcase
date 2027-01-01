import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DS_DEFAULT_ICONS, DS_ICON_CATEGORIES } from "@design-system/icons";
import { DsIcon } from "./icon";

const iconNames = Object.keys(DS_DEFAULT_ICONS).sort();
const iconCategories = Object.entries(DS_ICON_CATEGORIES).map(
    ([category, icons]) => ({
        category,
        names: Object.keys(icons).sort(),
    }),
);

const meta: Meta<DsIcon> = {
    title: "Components/Icon",
    parameters: {
        docs: {
            description: {
                component: `\`ds-icon\` from \`@design-system/ui\` renders a registry-driven SVG icon from \`@design-system/icons\`, with optional label, color, and stroke width.

### When to use

- Use for decorative or labeled icons inside components and custom layouts when a dedicated icon component is needed.

### When not to use

- Use \`ds-icon-button\` for clickable icon actions, and \`ds-spinner\` for loading indicators.
- Use \`ds-badge\` or \`ds-banner\` when an icon accompanies status text.

### How to use

- Set required \`name\` from the icon registry, plus \`label\` for an accessible name instead of \`aria-hidden\`, \`color\`, and \`strokeWidth\`.
- The \`size\` input controls icon dimensions (icon size token, pixels, or CSS length) rather than density; surrounding spacing inherits density.

### Related

- libs/design-system/ui/docs/design-system-components.md
- libs/design-system/icons/docs/design-system-icons.md`,
            },
        },
    },
    component: DsIcon,
    args: {
        name: "bell",
        strokeWidth: 1.75,
    },
    argTypes: {
        name: {
            control: "select",
            options: iconNames,
        },
        size: {
            control: "select",
            options: ["inherit", "xs", "sm", "md", "lg", "xl"],
            mapping: { inherit: undefined },
        },
        color: { control: "color" },
        strokeWidth: {
            control: { type: "range", min: 0.5, max: 3, step: 0.25 },
        },
    },
};

export default meta;
type Story = StoryObj<DsIcon>;

export const Default: Story = {};

export const Large: Story = {
    args: { name: "sparkles", size: "lg" },
};

export const WithLabel: Story = {
    args: { name: "info", size: "lg", label: "Information" },
};

export const AllByCategory: Story = {
    render: () => ({
        props: { categories: iconCategories },
        template: `
            <div style="display: grid; gap: var(--ds-space-6);">
                @for (category of categories; track category.category) {
                    <section>
                        <h3>{{ category.category }}</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: var(--ds-space-3);">
                            @for (name of category.names; track name) {
                                <div style="display: flex; align-items: center; gap: var(--ds-space-2);">
                                    <ds-icon [name]="name" size="md" />
                                    <code>{{ name }}</code>
                                </div>
                            }
                        </div>
                    </section>
                }
            </div>
        `,
    }),
};
