import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsRichTextEditor } from "./rich-text-editor";
import type { DsRichTextEditorFormat } from "./rich-text-editor.types";

const HTML_VALUE = [
    "<h2>Q1 release notes</h2>",
    "<p>Our first quarterly release brings a faster <strong>checkout flow</strong>, a refreshed <a href=\"#\">design system</a>, and new reporting controls.</p>",
    "<h3>Highlights</h3>",
    "<ul><li>Reduced checkout latency by <strong>38%</strong> across all regions.</li><li>Added <em>bulk actions</em> to the orders table.</li></ul>",
    "<blockquote>Teams can now ship widget updates without touching the host shell.</blockquote>",
].join("");

const MARKDOWN_VALUE = [
    "## Q1 release notes",
    "",
    "Our first quarterly release brings a faster **checkout flow**, a refreshed [design system](#), and new reporting controls.",
    "",
    "### Highlights",
    "",
    "- Reduced checkout latency by **38%** across all regions.",
    "- Added *bulk actions* to the orders table.",
    "",
    "> Teams can now ship widget updates without touching the host shell.",
].join("\n");

interface RichTextEditorStoryArgs {
    value: string;
    format: DsRichTextEditorFormat;
    label: string;
    placeholder: string;
    showToolbar: boolean;
    showSource: boolean;
    showCounts: boolean;
    disabled: boolean;
    readonly: boolean;
    invalid: boolean;
    error?: string;
    size: "sm" | "md" | "lg";
}

const meta: Meta<RichTextEditorStoryArgs> = {
    title: "Forms/Rich text editor",
    args: {
        value: HTML_VALUE,
        format: "html",
        label: "Release notes",
        placeholder: "Start writing...",
        showToolbar: true,
        showSource: false,
        showCounts: true,
        disabled: false,
        readonly: false,
        invalid: false,
    },
    argTypes: {
        format: { control: "inline-radio", options: ["html", "markdown"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        value: { control: "text" },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsRichTextEditor] },
        template: `
            <ds-rich-text-editor
                [(value)]="value"
                [format]="format"
                [label]="label"
                [placeholder]="placeholder"
                [showToolbar]="showToolbar"
                [showSource]="showSource"
                [showCounts]="showCounts"
                [disabled]="disabled"
                [readonly]="readonly"
                [invalid]="invalid"
                [error]="error"
                [size]="size"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<RichTextEditorStoryArgs>;

export const Html: Story = {};

export const Markdown: Story = {
    args: {
        format: "markdown",
        value: MARKDOWN_VALUE,
    },
};

export const WithSource: Story = {
    args: { showSource: true },
};

export const Empty: Story = {
    args: { value: "" },
};

export const Disabled: Story = {
    args: { disabled: true },
};

export const Readonly: Story = {
    args: { readonly: true },
};

export const Invalid: Story = {
    args: { invalid: true, error: "Release notes are required" },
};

export const Compact: Story = {
    args: { size: "sm" },
};
