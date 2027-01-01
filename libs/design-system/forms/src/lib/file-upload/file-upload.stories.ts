import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsFileUpload } from "./file-upload";

const meta: Meta<DsFileUpload> = {
    title: "Forms/File upload",
    component: DsFileUpload,
    args: {
        label: "Attachments",
        hint: "PDF, PNG, or JPG up to 5 MB.",
        dropHint: "PDF, PNG, or JPG",
        accept: ".pdf,image/*",
        maxSize: 5 * 1024 * 1024,
        multiple: true,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        loading: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        maxSize: { control: "number" },
        maxFiles: { control: "number" },
    },
};

export default meta;
type Story = StoryObj<DsFileUpload>;

export const Default: Story = {};

export const SingleFile: Story = {
    args: {
        label: "Profile photo",
        hint: "Upload one image.",
        accept: "image/*",
        multiple: false,
        dropHint: "PNG or JPG",
    },
};

export const WithMaxFiles: Story = {
    args: {
        label: "Documents",
        hint: "Choose up to 3 files.",
        maxFiles: 3,
        dropHint: "Up to 3 files",
    },
};

export const WithError: Story = {
    args: {
        label: "Attachments",
        hint: undefined,
        error: "Upload at least one attachment.",
        required: true,
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};

export const ReadOnly: Story = {
    args: { readonly: true },
};

export const Loading: Story = {
    args: { loading: true, label: "Attachments", hint: undefined },
};

export const Small: Story = {
    args: { size: "sm", hint: undefined },
};

export const Large: Story = {
    args: { size: "lg" },
};

export const WithFiles: Story = {
    render: () => ({
        props: {
            value: [
                new File(["Design overview"], "design-overview.pdf", {
                    type: "application/pdf",
                }),
                new File([new Uint8Array(2048)], "team-photo.png", {
                    type: "image/png",
                }),
            ],
        },
        moduleMetadata: { imports: [DsFileUpload] },
        template: `
            <ds-file-upload
                label="Attachments"
                hint="Drag files onto the area above or browse."
                accept=".pdf,image/*"
                [multiple]="true"
                [maxSize]="5242880"
                [value]="value"
            />
        `,
    }),
};
