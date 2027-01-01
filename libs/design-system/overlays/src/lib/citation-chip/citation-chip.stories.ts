import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { DsCitationChip } from "./citation-chip";
import type { DsCitationPreview } from "./citation-chip.types";

const citationActivated = fn().mockName("citation-chip.activated");

interface CitationChipStoryArgs {
    label: string;
    marker: string | number | undefined;
    icon: string | undefined;
    size: "sm" | "md" | "lg";
    disabled: boolean;
    linger: boolean;
    placement:
        "top" | "bottom" | "left" | "right" | "bottom-start" | "bottom-end";
    preview: DsCitationPreview | undefined;
}

const meta: Meta<CitationChipStoryArgs> = {
    title: "Overlays/Citation Chip",
    parameters: {
        docs: {
            description: {
                component: `\`ds-citation-chip\` from \`@design-system/overlays\` renders an interactive citation trigger with optional marker and icon and a rich preview through \`[dsHoverCard]\`.

### When to use

- Use for references, sources, and inline citations that open a preview with title, kind, snippet, and metadata.

### When not to use

- Use \`ds-chip\` or \`ds-chip-list\` for generic tags and filters, and \`ds-badge\` for static labels.
- Use \`ds-button\` for commands.

### How to use

- Set required \`label\`, plus \`marker\`, \`icon\`, \`disabled\`, \`ariaLabel\`, \`preview\`, \`previewTemplate\`, \`placement\`, \`showDelay\`, \`hideDelay\`, \`linger\`, \`previewWidth\`, \`previewMaxHeight\`, \`previewLabel\`, and \`openLabel\`; listen to \`activated\`. On coarse pointers the preview exposes an explicit Open action.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/overlays/docs/design-system-components-overlays-tooltip-hover-card.md`,
            },
        },
    },
    args: {
        label: "Workspace lookup notes",
        marker: 1,
        icon: "file",
        disabled: false,
        linger: false,
        placement: "bottom-start",
        preview: {
            title: "Workspace lookup notes",
            kind: "PDF",
            icon: "file",
            snippet:
                "A short excerpt from the source that gives enough context before opening the full document.",
            metadata: [
                { label: "Page", value: "4" },
                { label: "Section", value: "Lookup results" },
            ],
        },
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        placement: {
            control: "select",
            options: [
                "top",
                "bottom",
                "left",
                "right",
                "bottom-start",
                "bottom-end",
            ],
        },
        preview: { control: "object" },
        linger: { control: "boolean" },
        disabled: { control: "boolean" },
    },
    render: (args) => ({
        props: { ...args, onActivated: citationActivated },
        moduleMetadata: { imports: [DsCitationChip] },
        template: `
            <div style="padding: var(--ds-space-8);">
                <ds-citation-chip
                    [label]="label"
                    [marker]="marker"
                    [icon]="icon"
                    [size]="size"
                    [disabled]="disabled"
                    [linger]="linger"
                    [placement]="placement"
                    [preview]="preview"
                    (activated)="onActivated($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<CitationChipStoryArgs>;

export const Default: Story = {};

export const Lingering: Story = {
    args: { linger: true },
};

export const WithoutPreview: Story = {
    args: { preview: undefined, marker: undefined },
};

export const Disabled: Story = {
    args: { disabled: true },
};

export const LargeDensity: Story = {
    args: { size: "lg" },
};

export const CustomPreviewTemplate: Story = {
    render: () => ({
        props: {},
        moduleMetadata: { imports: [DsCitationChip] },
        template: `
            <div style="padding: var(--ds-space-8);">
                <ds-citation-chip
                    label="Mock source document"
                    marker="2"
                    icon="globe"
                    [previewTemplate]="customPreview"
                />
                <ng-template #customPreview let-preview>
                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-2);">
                        <span style="font-size: var(--ds-font-size-xs); color: var(--ds-color-text-muted);">
                            WEBSITE
                        </span>
                        <strong>{{ preview?.title ?? "Mock source document" }}</strong>
                        <span style="color: var(--ds-color-text-muted);">
                            Custom preview content can be as small or as large as
                            the consumer needs.
                        </span>
                    </div>
                </ng-template>
            </div>
        `,
    }),
};
