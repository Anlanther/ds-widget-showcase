import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function writeFixture(root, relativePath, content) {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
}

const VALID_DESIGN_SYSTEM_STORY = `import type { Meta, StoryObj } from "@storybook/angular-vite";

const meta: Meta = {
    title: "Components/Button",
    parameters: {
        docs: {
            description: {
                component: \`ds-button from @design-system/ui renders a command button.

### When to use

- Use for commands.

### When not to use

- Use ds-tabs for navigation.

### How to use

- Set variant and project the label.

### Related

- docs/design-system.md\`,
            },
        },
    },
};

export default meta;
`;

const VALID_STORIES = `const meta = {
    title: "Widgets/Core/Group/Demo",
};

export default meta;

export const ResizableWidgetFrame = {};
export const WindowFrame = {};
export const LoadingWorkspace = {};
export const LoadingWindow = {};
export const LoadingPreview = {};
export const LoadingContent = {};
export const MockData = {};
export const ErrorWorkspace = {};
export const ErrorWindow = {};
export const ContentError = {};
`;

const VALID_DOCS_TS = `import type { CustomComponentDoc, DesignSystemComponentDoc } from "@workspace/storybook";

export const DESIGN_SYSTEM_COMPONENTS: readonly DesignSystemComponentDoc[] = [
    { packageName: "@design-system/ui", className: "DsButton", selector: "ds-button" },
    { packageName: "@design-system/ui", className: "DsEmptyState", selector: "ds-empty-state" },
];

export const CUSTOM_COMPONENTS: readonly CustomComponentDoc[] = [
    {
        name: "Demo",
        path: "apps/widgets/core/group/demo/src/app/demo.ts",
        purpose: "Widget shell.",
    },
    {
        name: "DemoChild",
        path: "apps/widgets/core/group/demo/src/app/components/demo-child/demo-child.ts",
        purpose: "Child component.",
    },
];
`;

const VALID_WIDGET_DOCS = `# Demo Widget

## Features

- Renders a demo.

## Design system components

| Package | Class | Selector |
| --- | --- | --- |
| \`@design-system/ui\` | \`DsButton\` | \`ds-button\` |

## Custom components

- Demo.
`;

const VALID_WIDGET_KIT_STORY = `import { WkDemo } from "./wk-demo";

const meta = {
    title: "Widget Kit/Chat/Demo",
    component: WkDemo,
    parameters: {
        docs: {
            description: {
                component: \`wk-demo from @widget-kit/chat renders a demo component.

### When to use

- Use for demo states.

### When not to use

- Do not use for unrelated states.

### How to use

- Set the demo inputs and listen to the outputs.

### Related

- libs/widget-kit/chat/docs/chat.md\`,
            },
        },
    },
};

export default meta;
`;

export function createFixture() {
    const root = fs.mkdtempSync(
        path.join(os.tmpdir(), "storybook-docs-check-"),
    );
    writeFixture(
        root,
        "libs/design-system/ui/src/lib/button/button.stories.ts",
        VALID_DESIGN_SYSTEM_STORY,
    );
    writeFixture(root, "libs/widget-kit/chat/project.json", "{}\n");
    writeFixture(
        root,
        "libs/widget-kit/chat/src/index.ts",
        `export * from "./lib/demo/wk-demo";\n`,
    );
    writeFixture(
        root,
        "libs/widget-kit/chat/src/lib/demo/wk-demo.ts",
        `@Component({ selector: "wk-demo" })\nexport class WkDemo {}\n`,
    );
    writeFixture(
        root,
        "libs/widget-kit/chat/src/lib/demo/wk-demo.stories.ts",
        VALID_WIDGET_KIT_STORY,
    );
    writeFixture(root, "apps/widgets/core/group/demo/project.json", "{}\n");
    writeFixture(
        root,
        "apps/widgets/core/group/demo/src/app/demo.ts",
        `import { DsButton } from "@design-system/ui";\n`,
    );
    writeFixture(
        root,
        "apps/widgets/core/group/demo/src/app/components/demo-child/demo-child.ts",
        `import { DsEmptyState } from "@design-system/ui";\n`,
    );
    writeFixture(
        root,
        "apps/widgets/core/group/demo/storybook/demo.stories.ts",
        VALID_STORIES,
    );
    writeFixture(
        root,
        "apps/widgets/core/group/demo/storybook/demo.docs.ts",
        VALID_DOCS_TS,
    );
    writeFixture(
        root,
        "apps/widgets/core/group/demo/docs/demo.md",
        VALID_WIDGET_DOCS,
    );
    writeFixture(
        root,
        "libs/design-system/ui/storybook/pages/introduction.mdx",
        `import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Introduction" />

- [Components](?path=/docs/components-overview--docs)
- [Widget Kit](?path=/docs/widget-kit-overview--docs)
- [Widgets](?path=/docs/widgets-overview--docs)
`,
    );
    writeFixture(
        root,
        "libs/design-system/ui/storybook/pages/components.mdx",
        `import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Components Overview" />

<a href="?path=/docs/components-button--docs">Button</a>
`,
    );
    writeFixture(
        root,
        "libs/design-system/ui/storybook/pages/widget-kit.mdx",
        `import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Widget Kit Overview" />

<a href="?path=/docs/widget-kit-chat-demo--docs">Demo</a>
`,
    );
    writeFixture(
        root,
        "libs/design-system/ui/storybook/pages/widgets.mdx",
        `import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Widgets Overview" />

<a href="?path=/docs/widgets-core-group-demo--docs">Demo</a>
`,
    );
    return root;
}

export function withFixture(callback) {
    const root = createFixture();
    try {
        callback(root);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
}

export const fixturePaths = {
    designSystemStory: "libs/design-system/ui/src/lib/button/button.stories.ts",
    widgetStories: "apps/widgets/core/group/demo/storybook/demo.stories.ts",
    widgetDocsTs: "apps/widgets/core/group/demo/storybook/demo.docs.ts",
    widgetDocsMarkdown: "apps/widgets/core/group/demo/docs/demo.md",
    widgetRoot: "apps/widgets/core/group/demo",
    widgetKitComponent: "libs/widget-kit/chat/src/lib/demo/wk-demo.ts",
    widgetKitStory: "libs/widget-kit/chat/src/lib/demo/wk-demo.stories.ts",
    catalogIntroductionPage:
        "libs/design-system/ui/storybook/pages/introduction.mdx",
    catalogComponentsPage:
        "libs/design-system/ui/storybook/pages/components.mdx",
    catalogWidgetsPage: "libs/design-system/ui/storybook/pages/widgets.mdx",
};
