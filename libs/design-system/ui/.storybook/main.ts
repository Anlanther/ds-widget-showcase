import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/angular";

const stylesIncludePath = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../../styles/scss",
);

interface WebpackLoader {
    loader?: string;
    options?: Record<string, unknown>;
}

interface WebpackRule {
    oneOf?: unknown;
    rules?: unknown;
    use?: unknown;
}

function isSassLoader(value: unknown): value is WebpackLoader {
    return Boolean(
        value &&
        typeof value === "object" &&
        typeof (value as WebpackLoader).loader === "string" &&
        (value as WebpackLoader).loader?.includes("sass-loader"),
    );
}

function withStylesLoadPath(loader: WebpackLoader): void {
    const options = { ...(loader.options ?? {}) };
    const existing = options["sassOptions"];

    options["sassOptions"] = (
        loaderContext: unknown,
    ): Record<string, unknown> => {
        const base =
            typeof existing === "function"
                ? (existing as (context: unknown) => Record<string, unknown>)(
                      loaderContext,
                  )
                : ((existing as Record<string, unknown> | undefined) ?? {});
        const loadPaths = Array.isArray(base["loadPaths"])
            ? (base["loadPaths"] as unknown[]).filter(
                  (entry): entry is string => typeof entry === "string",
              )
            : [];
        return {
            ...base,
            loadPaths: [...loadPaths, stylesIncludePath],
        };
    };
    loader.options = options;
}

function patchRules(rules: unknown): void {
    if (!Array.isArray(rules)) {
        return;
    }
    for (const rule of rules) {
        if (!rule || typeof rule !== "object") {
            continue;
        }
        const candidate = rule as WebpackRule;
        patchRules(candidate.oneOf);
        patchRules(candidate.rules);
        if (Array.isArray(candidate.use)) {
            for (const use of candidate.use) {
                if (isSassLoader(use)) {
                    withStylesLoadPath(use);
                }
            }
        } else if (isSassLoader(candidate.use)) {
            withStylesLoadPath(candidate.use);
        }
        if (isSassLoader(candidate)) {
            withStylesLoadPath(candidate);
        }
    }
}

const config: StorybookConfig = {
    stories: ["../../**/*.@(mdx|stories.@(js|jsx|ts|tsx))"],
    addons: [],
    framework: {
        name: "@storybook/angular",
        options: {},
    },
    webpackFinal: async (webpackConfig) => {
        patchRules(webpackConfig.module?.rules);
        return webpackConfig;
    },
};

export default config;
