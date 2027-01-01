import {
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DS_DEFAULT_THEME_TOKENS, DsSize } from "@design-system/tokens";
import { DsBadge } from "../badge/badge";
import { DsKeyMetric } from "./key-metric";
import { DsKeyMetrics, type DsKeyMetricsGutter } from "./key-metrics";

const accentToneOptions = Object.keys(DS_DEFAULT_THEME_TOKENS.accents);

const metrics = [
    { label: "Widgets", value: 6 },
    { label: "Available in release", value: 5 },
    { label: "With recorded usage", value: 4 },
    { label: "Saved placements", value: 12 },
    { label: "Deprecated or retired", value: 1 },
    { label: "Without active release", value: 2 },
];

interface KeyMetricsStoryArgs {
    cols: number | "auto";
    minColWidth: string;
    gutter: DsKeyMetricsGutter;
    size?: DsSize;
    accentTone?: string;
}

const meta: Meta<KeyMetricsStoryArgs> = {
    title: "Components/Key Metrics",
    component: DsKeyMetrics,
    decorators: [
        moduleMetadata({
            imports: [DsKeyMetric, DsBadge],
        }),
    ],
    args: {
        cols: "auto",
        minColWidth: "150px",
        gutter: "md",
        accentTone: undefined,
    },
    argTypes: {
        cols: { control: "select", options: ["auto", 2, 3] },
        minColWidth: { control: "text" },
        gutter: { control: "select", options: ["none", "sm", "md", "lg"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        accentTone: { control: "select", options: accentToneOptions },
    },
    render: (args) => ({
        props: { ...args, metrics },
        template: `
            <ds-key-metrics
                [cols]="cols"
                [minColWidth]="minColWidth"
                [gutter]="gutter"
                [size]="size"
                ariaLabel="Key metrics"
            >
                @for (metric of metrics; track metric.label) {
                    <ds-key-metric
                        [label]="metric.label"
                        [value]="metric.value"
                        [accentTone]="accentTone"
                    />
                }
            </ds-key-metrics>
        `,
    }),
};

export default meta;
type Story = StoryObj<KeyMetricsStoryArgs>;

export const Default: Story = {};

export const FixedColumns: Story = {
    args: { cols: 2 },
};

export const Small: Story = {
    args: { size: "sm" },
};

export const Large: Story = {
    args: { size: "lg" },
};

export const Accented: Story = {
    args: { accentTone: "primary" },
};

export const Narrow: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobileSmall",
        },
    },
};

export const ProjectedValues: Story = {
    render: () => ({
        props: {},
        template: `
            <ds-key-metrics ariaLabel="Status summary">
                <ds-key-metric label="Release status">
                    <ds-badge variant="success">Available</ds-badge>
                </ds-key-metric>
                <ds-key-metric label="Lifecycle status">
                    <ds-badge variant="warning">Deprecated</ds-badge>
                </ds-key-metric>
                <ds-key-metric label="Widgets" [value]="12" />
            </ds-key-metrics>
        `,
    }),
};
