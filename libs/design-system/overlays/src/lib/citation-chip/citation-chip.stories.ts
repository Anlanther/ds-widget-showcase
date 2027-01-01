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
