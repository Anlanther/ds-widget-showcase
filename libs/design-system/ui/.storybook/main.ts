import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/angular-vite";
import remarkGfm from "remark-gfm";

const workspaceRoot = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../../../..",
);
const basePath = process.env["STORYBOOK_BASE_PATH"] ?? "/";

const config: StorybookConfig = {
    stories: [
        "../../**/*.@(mdx|stories.@(js|jsx|ts|tsx))",
        "../../../widget-kit/**/*.@(mdx|stories.@(js|jsx|ts|tsx))",
        "../../../widget-frame/**/*.@(mdx|stories.@(js|jsx|ts|tsx))",
        "../../../../apps/widgets/**/storybook/**/*.@(mdx|stories.@(js|jsx|ts|tsx))",
        "../../../../apps/showcase/src/**/*.@(mdx|stories.@(js|jsx|ts|tsx))",
    ],
    addons: [
        {
            name: "@storybook/addon-docs",
            options: {
                mdxPluginOptions: {
                    mdxCompileOptions: {
                        remarkPlugins: [remarkGfm],
                    },
                },
            },
        },
    ],
    framework: "@storybook/angular-vite",
    viteFinal: (viteConfig) => {
        const existingAllow = viteConfig.server?.fs?.allow ?? [];
        return {
            ...viteConfig,
            base: basePath,
            // Vite 8 resolves tsconfig path aliases from its top-level tsconfig.
            tsconfig: viteConfig.tsconfig ?? ".storybook/tsconfig.json",
            server: {
                ...viteConfig.server,
                fs: {
                    ...viteConfig.server?.fs,
                    allow: existingAllow.includes(workspaceRoot)
                        ? existingAllow
                        : [...existingAllow, workspaceRoot],
                },
            },
        };
    },
};

export default config;
