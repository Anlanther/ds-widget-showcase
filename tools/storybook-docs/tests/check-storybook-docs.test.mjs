import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { checkStorybookDocs } from "../check-storybook-docs.mjs";
import {
    fixturePaths,
    withFixture,
    writeFixture,
} from "./storybook-docs-fixture.mjs";

function messages(errors) {
    return errors.map((error) => error.message);
}

test("accepts a widget with valid stories, docs inventories and docs headings", () => {
    withFixture((root) => {
        assert.deepEqual(checkStorybookDocs(root), []);
    });
});

test("reports missing widget-kit component stories", () => {
    withFixture((root) => {
        fs.rmSync(path.join(root, fixturePaths.widgetKitStory));
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Widget-kit component story file is missing for libs/widget-kit/chat/src/lib/demo/wk-demo.ts.",
            ),
        );
    });
});

test("reports widget-kit stories missing multi-component coverage", () => {
    withFixture((root) => {
        writeFixture(root, "libs/widget-kit/grid/project.json", "{}\n");
        writeFixture(
            root,
            "libs/widget-kit/grid/src/index.ts",
            `export * from "./lib/cells/status-cell";\n`,
        );
        writeFixture(
            root,
            "libs/widget-kit/grid/src/lib/cells/status-cell.ts",
            `@Component({ selector: "wk-status-cell" })\nexport class WkStatusCellRenderer {}\n\n@Component({ selector: "wk-boolean-cell" })\nexport class WkBooleanCellRenderer {}\n`,
        );
        writeFixture(
            root,
            "libs/widget-kit/grid/src/lib/cells/status-cell.stories.ts",
            `import { WkStatusCellRenderer } from "./status-cell";

const meta = {
    title: "Widget Kit/Grid/Status Cell",
    component: WkStatusCellRenderer,
    parameters: {
        docs: {
            description: {
                component: \`Status cell.

### When to use

- Use in grids.

### When not to use

- Do not use outside grids.

### How to use

- Configure column rules.

### Related

- libs/widget-kit/grid/docs/grid-cells.md\`,
            },
        },
    },
};

export default meta;
`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Widget-kit story file is missing coverage for component(s): WkBooleanCellRenderer.",
            ),
        );
    });
});

test("reports widget-kit story metadata violations", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetKitStory,
            `import { WkDemo } from "./wk-demo";

const meta = {
    title: "Chat/Demo",
    component: WkDemo,
    parameters: {
        docs: {
            description: {
                component: "A demo without required headings.",
            },
        },
    },
};

export default meta;
`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                'Widget-kit story title must start with "Widget Kit/".',
            ),
        );
        assert.ok(
            errors.some(
                (message) =>
                    message.includes("### When to use") &&
                    message.includes("### Related"),
            ),
        );
    });

    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetKitStory,
            `import { WkDemo } from "./wk-demo";

const meta = {
    title: "Widget Kit/Chat/Demo",
    component: WkDemo,
};

export default meta;
`,
        );
        assert.ok(
            messages(checkStorybookDocs(root)).includes(
                "Widget-kit story meta is missing parameters.docs.description.component.",
            ),
        );
    });
});

test("reports Storybook imports in widget-kit runtime code", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetKitComponent,
            `import { fn } from "storybook/test";

@Component({ selector: "wk-demo" })
export class WkDemo {}\n`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Widget-kit runtime code must not import Storybook packages.",
            ),
        );
    });
});

test("reports design system stories missing the required docs headings", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.designSystemStory,
            `const meta = {
                parameters: {
                    docs: {
                        description: {
                            component: "A button without required headings.",
                        },
                    },
                },
            };
            export default meta;
            `,
        );
        const errors = checkStorybookDocs(root);
        assert.ok(
            errors.some(
                (error) =>
                    error.file === fixturePaths.designSystemStory &&
                    error.message.includes("### When to use") &&
                    error.message.includes("### Related"),
            ),
        );
    });
});

test("reports widget stories missing required story exports", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetStories,
            `export default meta;
            export const ResizableWidgetFrame = {};
            `,
        );
        const errors = checkStorybookDocs(root);
        assert.ok(
            errors.some(
                (error) =>
                    error.file === fixturePaths.widgetStories &&
                    error.message.includes(
                        "LoadingWorkspace, LoadingWindow, LoadingPreview, LoadingContent, MockData, ErrorWorkspace, ErrorWindow, ContentError",
                    ),
            ),
        );
    });
});

test("reports missing widget storybook docs files", () => {
    withFixture((root) => {
        fs.rmSync(path.join(root, fixturePaths.widgetDocsTs));
        const errors = checkStorybookDocs(root);
        assert.ok(
            messages(errors).includes(
                "Widget is missing storybook/demo.docs.ts.",
            ),
        );
    });
});

test("reports design system inventory mismatches with widget source imports", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetDocsTs,
            `export const DESIGN_SYSTEM_COMPONENTS = [
                { packageName: "@design-system/ui", className: "DsButton", selector: "ds-button" },
            ];
            export const CUSTOM_COMPONENTS = [
                { name: "Demo", path: "apps/widgets/core/group/demo/src/app/demo.ts", purpose: "Widget shell." },
                { name: "DemoChild", path: "apps/widgets/core/group/demo/src/app/components/demo-child/demo-child.ts", purpose: "Child." },
            ];
            `,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "DESIGN_SYSTEM_COMPONENTS is missing DsEmptyState from @design-system/ui.",
            ),
        );
    });

    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetDocsTs,
            `export const DESIGN_SYSTEM_COMPONENTS = [
                { packageName: "@design-system/ui", className: "DsButton", selector: "ds-button" },
                { packageName: "@design-system/ui", className: "DsEmptyState", selector: "ds-empty-state" },
                { packageName: "@design-system/ui", className: "DsBadge", selector: "ds-badge" },
            ];
            export const CUSTOM_COMPONENTS = [
                { name: "Demo", path: "apps/widgets/core/group/demo/src/app/demo.ts", purpose: "Widget shell." },
                { name: "DemoChild", path: "apps/widgets/core/group/demo/src/app/components/demo-child/demo-child.ts", purpose: "Child." },
            ];
            `,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "DESIGN_SYSTEM_COMPONENTS lists DsBadge from @design-system/ui, but apps/widgets/core/group/demo/src does not import it.",
            ),
        );
    });
});

test("reports missing and stale custom component entries", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetDocsTs,
            `export const DESIGN_SYSTEM_COMPONENTS = [
                { packageName: "@design-system/ui", className: "DsButton", selector: "ds-button" },
                { packageName: "@design-system/ui", className: "DsEmptyState", selector: "ds-empty-state" },
            ];
            export const CUSTOM_COMPONENTS = [
                { name: "Demo", path: "apps/widgets/core/group/demo/src/app/demo.ts", purpose: "Widget shell." },
                { name: "Removed", path: "apps/widgets/core/group/demo/src/app/components/removed/removed.ts", purpose: "Removed child." },
            ];
            `,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "CUSTOM_COMPONENTS is missing src/app/components/demo-child.",
            ),
        );
        assert.ok(
            errors.includes(
                "CUSTOM_COMPONENTS lists src/app/components/removed, which does not exist.",
            ),
        );
    });

    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetDocsTs,
            `export const DESIGN_SYSTEM_COMPONENTS = [
                { packageName: "@design-system/ui", className: "DsButton", selector: "ds-button" },
                { packageName: "@design-system/ui", className: "DsEmptyState", selector: "ds-empty-state" },
            ];
            export const CUSTOM_COMPONENTS = [
                { name: "DemoChild", path: "apps/widgets/core/group/demo/src/app/components/demo-child/demo-child.ts", purpose: "Child." },
            ];
            `,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "CUSTOM_COMPONENTS is missing the root widget component apps/widgets/core/group/demo/src/app/demo.ts.",
            ),
        );
    });
});

test("follows docs section re-exports for widget docs inventories", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.widgetDocsTs,
            `export { DESIGN_SYSTEM_COMPONENTS } from "./docs/design-system-components.docs";
            export { CUSTOM_COMPONENTS } from "./docs/custom-components.docs";
            `,
        );
        writeFixture(
            root,
            "apps/widgets/core/group/demo/storybook/docs/design-system-components.docs.ts",
            `export const DESIGN_SYSTEM_COMPONENTS = [
                { packageName: "@design-system/ui", className: "DsButton", selector: "ds-button" },
                { packageName: "@design-system/ui", className: "DsEmptyState", selector: "ds-empty-state" },
            ];
            `,
        );
        writeFixture(
            root,
            "apps/widgets/core/group/demo/storybook/docs/custom-components.docs.ts",
            `export const CUSTOM_COMPONENTS = [
                { name: "Demo", path: "src/app/demo.ts", purpose: "Widget shell." },
                { name: "DemoChild", path: "src/app/components/demo-child/demo-child.ts", purpose: "Child." },
            ];
            `,
        );
        assert.deepEqual(checkStorybookDocs(root), []);
    });
});

const VALID_SHOWCASE_STORY = `import type { Meta, StoryObj } from "@storybook/angular-vite";

const meta: Meta = {
    title: "Showcase/Apps/App Card",
    parameters: {
        docs: {
            description: {
                component: \`app-app-card renders an app tile.

### When to use

- Use in app lists.

### When not to use

- Use ds-card for generic content.

### How to use

- Set app and listen to open.

### Related

- apps/showcase/docs/apps-directory.md\`,
            },
        },
    },
};

export default meta;
export const Default = {};
export const MobileViewport = {};
`;

function writeShowcaseComponent(
    root,
    relativePath,
    source = "@Component({})\nexport class Demo {}\n",
) {
    writeFixture(root, relativePath, source);
}

test("accepts showcase components with valid stories and exemptions", () => {
    withFixture((root) => {
        writeShowcaseComponent(root, "apps/showcase/src/app/app.ts");
        writeShowcaseComponent(root, "apps/showcase/src/app/shell/shell.ts");
        writeShowcaseComponent(
            root,
            "apps/showcase/src/app/features/apps/apps-page.ts",
        );
        writeShowcaseComponent(
            root,
            "apps/showcase/src/app/features/apps/app-card/app-card.ts",
        );
        writeFixture(
            root,
            "apps/showcase/src/app/features/apps/app-card/app-card.stories.ts",
            VALID_SHOWCASE_STORY,
        );
        assert.deepEqual(checkStorybookDocs(root), []);
    });
});

test("reports missing showcase component stories", () => {
    withFixture((root) => {
        writeShowcaseComponent(
            root,
            "apps/showcase/src/app/features/apps/app-card/app-card.ts",
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(errors.includes("Showcase component story file is missing."));
    });
});

test("reports showcase stories with bad title, headings or missing exports", () => {
    withFixture((root) => {
        writeShowcaseComponent(
            root,
            "apps/showcase/src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts",
        );
        writeFixture(
            root,
            "apps/showcase/src/app/features/apps/components/app-editor-dialog/app-editor-dialog.stories.ts",
            `const meta = {
                title: "Apps/App Editor Dialog",
                parameters: {
                    docs: {
                        description: {
                            component: "Missing headings.",
                        },
                    },
                },
            };
            export default meta;
            export const Default = {};
            `,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(errors.includes('Story title must start with "Showcase/".'));
        assert.ok(
            errors.some((message) =>
                message.includes("is missing required heading(s)"),
            ),
        );
        assert.ok(
            errors.some((message) =>
                message.includes(
                    "missing required story exports: MobileViewport, Closed, Open",
                ),
            ),
        );
    });
});

test("reports stale and malformed showcase story exemptions", () => {
    withFixture((root) => {
        writeShowcaseComponent(root, "apps/showcase/src/app/app.ts");
        const errors = messages(checkStorybookDocs(root));
        const exemptionErrors = errors.filter((message) =>
            message.startsWith("Invalid showcase story exemption:"),
        );
        assert.ok(
            exemptionErrors.some((message) =>
                message.includes(
                    "does not match an existing showcase @Component file",
                ),
            ),
        );
    });
});

test("reports storybook-only imports in showcase runtime code", () => {
    withFixture((root) => {
        writeShowcaseComponent(
            root,
            "apps/showcase/src/app/features/apps/app-card/app-card.ts",
            `import { createMockAppCardItem } from "@showcase/storybook";\n@Component({})\nexport class Demo {}\n`,
        );
        writeFixture(
            root,
            "apps/showcase/src/app/features/apps/app-card/app-card.stories.ts",
            VALID_SHOWCASE_STORY,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Storybook-only imports must stay in *.stories.ts files.",
            ),
        );
    });
});

test("reports missing catalog overview pages", () => {
    withFixture((root) => {
        fs.rmSync(path.join(root, fixturePaths.catalogComponentsPage));
        const errors = checkStorybookDocs(root);
        assert.ok(
            errors.some(
                (error) =>
                    error.file === fixturePaths.catalogComponentsPage &&
                    error.message ===
                        'Catalog overview page is missing for the "Components" folder.',
            ),
        );
    });
});

test("reports missing catalog overview cards", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.catalogComponentsPage,
            `import { Meta } from "@storybook/addon-docs/blocks";\n\n<Meta title="Components Overview" />\n`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Catalog overview page is missing a card linking to components-button--docs.",
            ),
        );
    });
});

test("reports duplicate and out-of-folder catalog overview cards", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.catalogComponentsPage,
            `import { Meta } from "@storybook/addon-docs/blocks";\n\n<Meta title="Components Overview" />\n\n<a href="?path=/docs/components-button--docs">Button</a>\n<a href="?path=/docs/components-button--docs">Button again</a>\n<a href="?path=/docs/data-table--docs">Table</a>\n`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Catalog overview page links to components-button--docs more than once.",
            ),
        );
        assert.ok(
            errors.includes(
                'Catalog overview page links to data-table--docs, which is not a docs entry in the "Components" folder.',
            ),
        );
    });
});

test("reports catalog overview pages with the wrong Meta title", () => {
    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.catalogComponentsPage,
            `import { Meta } from "@storybook/addon-docs/blocks";\n\n<Meta title="Components" />\n\n<a href="?path=/docs/components-button--docs">Button</a>\n`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                'Catalog overview page must set <Meta title="Components Overview" />.',
            ),
        );
    });
});

test("reports missing catalog introduction page and overview links", () => {
    withFixture((root) => {
        fs.rmSync(path.join(root, fixturePaths.catalogIntroductionPage));
        const errors = messages(checkStorybookDocs(root));
        assert.ok(errors.includes("Catalog introduction page is missing."));
    });

    withFixture((root) => {
        writeFixture(
            root,
            fixturePaths.catalogIntroductionPage,
            `import { Meta } from "@storybook/addon-docs/blocks";\n\n<Meta title="Introduction" />\n\n- [Components](?path=/docs/components-overview--docs)\n`,
        );
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Catalog introduction page is missing a link to the Widget Kit Overview page.",
            ),
        );
        assert.ok(
            errors.includes(
                "Catalog introduction page is missing a link to the Widgets Overview page.",
            ),
        );
    });
});

test("reports missing widget docs files and headings", () => {
    withFixture((root) => {
        writeFixture(root, fixturePaths.widgetDocsMarkdown, "# Demo\n");
        const errors = messages(checkStorybookDocs(root));
        assert.ok(
            errors.includes(
                "Widget docs is missing required heading(s): ## Features, ## Design system components, ## Custom components.",
            ),
        );
    });

    withFixture((root) => {
        fs.rmSync(path.join(root, fixturePaths.widgetDocsMarkdown));
        const errors = messages(checkStorybookDocs(root));
        assert.ok(errors.includes("Widget docs file is missing."));
    });
});
