import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import type { moduleFederationPlugin } from "@module-federation/sdk";
import { DefinePlugin } from "@rspack/core";
import type { Configuration } from "@rspack/core";
import { join } from "node:path";

const workspaceRoot = join(__dirname, "../..");

/**
 * With module output, the generated global styles JS entry is emitted as a
 * classic `defer` script while `styles.css` is already linked. Removing that
 * script avoids executing duplicate Module Federation runtime code and avoids
 * import.meta errors in the standalone index document.
 */
export function createFederatedIndexConfig(): {
    readonly input: string;
    readonly transformer: (html: string) => Promise<string>;
} {
    return {
        input: "./src/index.html",
        transformer: async (html: string): Promise<string> =>
            html.replace(/<script src="styles\.js" defer><\/script>/g, ""),
    };
}

export function createFederationOverrides(
    config: moduleFederationPlugin.ModuleFederationPluginOptions,
    options: { readonly isHost: boolean },
): Partial<Configuration> {
    const isServe = Boolean(
        process.env["RSPACK_SERVE"] || process.env["WEBPACK_SERVE"],
    );

    return {
        output: {
            uniqueName: config.name,
            publicPath: "auto",
            module: true,
        },
        resolve: {
            modules: ["node_modules", workspaceRoot],
        },
        ...(options.isHost ? {} : { devServer: { client: false } }),
        optimization: {
            runtimeChunk: options.isHost ? (isServe ? "single" : false) : false,
            splitChunks: {
                cacheGroups: {
                    default: false,
                    common: false,
                },
            },
        },
        plugins: [
            new ModuleFederationPlugin(config),
            // Optional AG Grid Enterprise licence key. Never commit a key;
            // provide AG_GRID_LICENSE_KEY through the environment or CI.
            new DefinePlugin({
                "process.env.AG_GRID_LICENSE_KEY": JSON.stringify(
                    process.env["AG_GRID_LICENSE_KEY"] ?? "",
                ),
            }),
        ],
    };
}
