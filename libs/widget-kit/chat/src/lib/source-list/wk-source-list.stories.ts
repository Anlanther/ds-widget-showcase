import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkSourceList } from "./wk-source-list";

const sourceActivated = fn().mockName("wk-source-list.sourceActivated");

const meta: Meta<WkSourceList> = {
    title: "Widget Kit/Chat/Source List",
    component: WkSourceList,
    parameters: {
        docs: {
            description: {
                component: `\`wk-source-list\` from \`@widget-kit/chat\` renders message sources as citation chips with rich previews and an activation output.

### When to use

- Use below an assistant message when responses cite web pages, PDFs, or workspace references.
- Use when citations need snippet previews, metadata, and a keyboard or touch accessible Open action.

### When not to use

- Do not use for generic links outside a chat message.
- Use \`ds-citation-chip\` directly for a single standalone citation.

### How to use

- Pass \`sources\`, optionally set \`ariaLabel\`, \`openLabel\`, and \`testId\`, and listen to \`sourceActivated\`.
- The list renders nothing when \`sources\` is empty.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/design-system/overlays/docs/design-system-components-overlays-tooltip-hover-card.md`,
            },
        },
    },
    args: {
        ariaLabel: "Sources",
        openLabel: "Open source",
        sources: [
            {
                id: "source-1",
                title: "Mock source document",
                url: "https://example.com/mock-source-document.pdf",
                kind: "pdf",
                snippet:
                    "A short excerpt from the mock PDF document that summarizes the key findings.",
                page: 2,
                section: "Summary",
                publishedAt: "2026-10-04T14:30:00.000Z",
            },
            {
                id: "source-2",
                title: "Workspace reference page",
                url: "https://example.com/workspace-reference",
                kind: "web",
                snippet:
                    "Reference documentation for workspace lookup behavior and citation links.",
                section: "Citations",
                publishedAt: "2026-11-02T08:15:00.000Z",
            },
        ],
    },
    render: (args) => ({
        props: { ...args, onSourceActivated: sourceActivated },
        moduleMetadata: { imports: [WkSourceList] },
        template: `
            <div style="padding: var(--ds-card-padding);">
                <wk-source-list
                    [sources]="sources"
                    [ariaLabel]="ariaLabel"
                    [openLabel]="openLabel"
                    (sourceActivated)="onSourceActivated($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkSourceList>;

export const Default: Story = {};

export const LongLabels: Story = {
    args: {
        sources: [
            {
                id: "source-long",
                title: "A very long source title that needs to truncate inside the citation chip",
                url: "https://example.com/long",
                kind: "web",
                snippet:
                    "Long source title preview content remains readable in the scrollable hover panel.",
            },
        ],
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
