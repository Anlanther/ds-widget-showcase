import {
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsBadge, type DsBadgeVariant } from "../badge/badge";
import { DsButton } from "../button/button";
import type { DsIconTileScale } from "../icon-tile/icon-tile";
import {
    DsHeader,
    DsHeaderAction,
    type DsHeaderAlign,
    type DsHeaderGap,
    type DsHeaderHeadingSize,
    type DsHeaderIconPosition,
    type DsHeaderLevel,
    type DsHeaderSubtitleSize,
} from "./header";

interface HeaderArgs {
    heading?: string;
    headingId?: string;
    subtitle?: string;
    subtitleId?: string;
    level?: DsHeaderLevel;
    headingSize?: DsHeaderHeadingSize;
    subtitleSize?: DsHeaderSubtitleSize;
    icon?: string;
    iconTone?: DsBadgeVariant;
    iconScale?: DsIconTileScale;
    iconPosition?: DsHeaderIconPosition;
    gap?: DsHeaderGap;
    align?: DsHeaderAlign;
    truncate?: boolean;
    size?: "sm" | "md" | "lg";
    showBadge?: boolean;
    showButton?: boolean;
}

const meta: Meta<HeaderArgs> = {
    title: "Components/Header",
    parameters: {
        docs: {
            description: {
                component: `\`ds-header\` from \`@design-system/ui\` renders a compact heading block with an optional leading icon tile, heading, subtitle, and trailing \`dsHeaderAction\` slot.

### When to use

- Use for card, dialog, bottom-sheet, and panel headers where the title block sits beside an icon and actions.

### When not to use

- Use \`ds-page-header\` for top-level page or section headings with a description and end-aligned content.
- Use plain heading elements for simple typography.

### How to use

- Set \`heading\`, \`subtitle\`, \`level\`, \`headingSize\`, \`subtitleSize\`, \`icon\`, \`iconTone\`, \`iconScale\`, \`iconPosition\`, \`gap\`, \`align\`, and \`truncate\`; project trailing content with \`dsHeaderAction\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-containers.md
- libs/design-system/ui/docs/design-system-components-display.md`,
            },
        },
    },
    decorators: [
        moduleMetadata({
            imports: [DsHeader, DsHeaderAction, DsBadge, DsButton],
        }),
    ],
    args: {
        heading: "Collaborators",
        subtitle: "People with access to this workspace",
        level: 2,
        headingSize: "lg",
        subtitleSize: "sm",
        icon: "users",
        iconTone: "primary",
        iconScale: "md",
        iconPosition: "start",
        gap: 3,
        align: "start",
        truncate: false,
        showBadge: true,
        showButton: false,
    },
    argTypes: {
        level: { control: "select", options: [1, 2, 3, 4, 5, 6] },
        headingSize: {
            control: "select",
            options: ["sm", "md", "lg", "xl", "2xl"],
        },
        subtitleSize: {
            control: "select",
            options: ["xs", "sm", "md", "lg"],
        },
        iconTone: {
            control: "select",
            options: [
                "neutral",
                "primary",
                "success",
                "warning",
                "danger",
                "info",
                "outline",
            ],
        },
        iconScale: { control: "select", options: ["sm", "md", "lg"] },
        iconPosition: { control: "select", options: ["start", "end"] },
        gap: { control: "select", options: [1, 2, 3, 4, 5, 6, 7, 8] },
        align: { control: "select", options: ["start", "center"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: ({
        showBadge,
        showButton,
        heading,
        headingId,
        subtitle,
        subtitleId,
        level,
        headingSize,
        subtitleSize,
        icon,
        iconTone,
        iconScale,
        iconPosition,
        gap,
        align,
        truncate,
        size,
    }) => ({
        props: {
            heading,
            headingId,
            subtitle,
            subtitleId,
            level,
            headingSize,
            subtitleSize,
            icon,
            iconTone,
            iconScale,
            iconPosition,
            gap,
            align,
            truncate,
            size,
            showBadge,
            showButton,
        },
        template: `
            <ds-header
                [heading]="heading"
                [headingId]="headingId"
                [subtitle]="subtitle"
                [subtitleId]="subtitleId"
                [level]="level"
                [headingSize]="headingSize"
                [subtitleSize]="subtitleSize"
                [icon]="icon"
                [iconTone]="iconTone"
                [iconScale]="iconScale"
                [iconPosition]="iconPosition"
                [gap]="gap"
                [align]="align"
                [truncate]="truncate"
                [size]="size"
            >
                @if (showBadge) {
                    <ds-badge dsHeaderAction variant="info">4</ds-badge>
                }
                @if (showButton) {
                    <ds-button dsHeaderAction variant="outline" size="sm">
                        Edit
                    </ds-button>
                }
            </ds-header>
        `,
    }),
};

export default meta;
type Story = StoryObj<HeaderArgs>;

export const Default: Story = {};

export const HeadingStyles: Story = {
    args: {
        heading: "Navigation lock",
        subtitle:
            "Stops tabs, apps, workspaces, and URL changes while enabled.",
        headingSize: "xl",
        subtitleSize: "md",
        icon: "lock",
        iconTone: "warning",
        showBadge: false,
        showButton: true,
    },
};

export const Centered: Story = {
    args: {
        heading: "Send Message",
        subtitle: "Broadcast a message to the current app channel",
        icon: "mail",
        align: "center",
        showBadge: false,
    },
};

export const Truncated: Story = {
    args: {
        heading:
            "Interoperability workspace with a long heading that truncates",
        subtitle:
            "This subtitle also truncates when the header is constrained by its container",
        truncate: true,
        showBadge: false,
    },
    render: (args) => ({
        props: { ...args },
        template: `
            <div style="width: 280px; border: 1px solid var(--ds-color-border); padding: var(--ds-space-3);">
                <ds-header
                    [heading]="heading"
                    [headingId]="headingId"
                    [subtitle]="subtitle"
                    [subtitleId]="subtitleId"
                    [level]="level"
                    [headingSize]="headingSize"
                    [subtitleSize]="subtitleSize"
                    [icon]="icon"
                    [iconTone]="iconTone"
                    [iconScale]="iconScale"
                    [iconPosition]="iconPosition"
                    [gap]="gap"
                    [align]="align"
                    [truncate]="truncate"
                    [size]="size"
                >
                    @if (showBadge) {
                        <ds-badge dsHeaderAction variant="info">4</ds-badge>
                    }
                </ds-header>
            </div>
        `,
    }),
};

export const DensitySmall: Story = {
    args: { size: "sm", showBadge: false },
};

export const DensityLarge: Story = {
    args: { size: "lg", showBadge: false },
};
