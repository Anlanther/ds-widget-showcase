import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import type { moduleFederationPlugin } from "@module-federation/sdk";
import type { Configuration } from "@rspack/core";
import { join } from "node:path";

const workspaceRoot = join(__dirname, "../..");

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
        plugins: [new ModuleFederationPlugin(config)],
    };
}
